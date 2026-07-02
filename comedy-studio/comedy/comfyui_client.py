"""ComfyUI local API client for txt2img and img2img."""

from __future__ import annotations

import os
import time
import uuid
from dataclasses import dataclass
from io import BytesIO
from typing import Any

import httpx
from PIL import Image

DEFAULT_URL = os.environ.get("COMFYUI_URL", "http://127.0.0.1:8188")
DEFAULT_MODEL = os.environ.get("COMFYUI_MODEL", "")
DEFAULT_TIMEOUT = int(os.environ.get("COMFYUI_TIMEOUT", "300"))


class ComfyUIError(Exception):
    pass


@dataclass
class ComfyUIImage:
    filename: str
    subfolder: str
    image_type: str


@dataclass
class GenerateResult:
    image: Image.Image
    seed: int
    model: str


class ComfyUIClient:
    def __init__(self, base_url: str = DEFAULT_URL, timeout: int = DEFAULT_TIMEOUT):
        self.base_url = base_url.rstrip("/")
        self.timeout = timeout
        self.client_id = str(uuid.uuid4())

    def _client(self) -> httpx.Client:
        return httpx.Client(base_url=self.base_url, timeout=30.0)

    def is_available(self) -> bool:
        try:
            with self._client() as client:
                response = client.get("/system_stats")
                return response.status_code == 200
        except httpx.HTTPError:
            return False

    def list_checkpoints(self) -> list[str]:
        with self._client() as client:
            response = client.get("/object_info/CheckpointLoaderSimple")
            response.raise_for_status()
            payload = response.json()
            return payload["CheckpointLoaderSimple"]["input"]["required"]["ckpt_name"][0]

    def resolve_model(self, model: str | None = None) -> str:
        if model:
            return model
        if DEFAULT_MODEL:
            return DEFAULT_MODEL
        checkpoints = self.list_checkpoints()
        if not checkpoints:
            raise ComfyUIError("ComfyUI 沒有可用的 checkpoint 模型")
        return checkpoints[0]

    def upload_image(self, image: Image.Image, name: str | None = None) -> str:
        name = name or f"comedy_studio_{uuid.uuid4().hex[:12]}.png"
        buf = BytesIO()
        image.convert("RGB").save(buf, format="PNG")
        buf.seek(0)

        with self._client() as client:
            response = client.post(
                "/upload/image",
                files={"image": (name, buf.getvalue(), "image/png")},
                data={"overwrite": "true"},
            )
            response.raise_for_status()
            payload = response.json()
            return payload.get("name", name)

    def generate_txt2img(
        self,
        prompt: str,
        negative_prompt: str = "blurry, low quality, watermark, text",
        width: int = 768,
        height: int = 768,
        steps: int = 24,
        cfg: float = 7.0,
        seed: int | None = None,
        model: str | None = None,
        sampler: str = "euler",
        scheduler: str = "normal",
    ) -> GenerateResult:
        model_name = self.resolve_model(model)
        seed = seed if seed is not None else int.from_bytes(os.urandom(4), "big")
        workflow = _build_txt2img_workflow(
            prompt=prompt,
            negative_prompt=negative_prompt,
            width=width,
            height=height,
            steps=steps,
            cfg=cfg,
            seed=seed,
            model=model_name,
            sampler=sampler,
            scheduler=scheduler,
        )
        image = self._run_workflow(workflow)
        return GenerateResult(image=image, seed=seed, model=model_name)

    def generate_img2img(
        self,
        image: Image.Image,
        prompt: str,
        negative_prompt: str = "blurry, low quality, watermark",
        denoise: float = 0.65,
        steps: int = 24,
        cfg: float = 7.0,
        seed: int | None = None,
        model: str | None = None,
        sampler: str = "euler",
        scheduler: str = "normal",
    ) -> GenerateResult:
        model_name = self.resolve_model(model)
        seed = seed if seed is not None else int.from_bytes(os.urandom(4), "big")
        uploaded = self.upload_image(image)
        workflow = _build_img2img_workflow(
            image_name=uploaded,
            prompt=prompt,
            negative_prompt=negative_prompt,
            denoise=denoise,
            steps=steps,
            cfg=cfg,
            seed=seed,
            model=model_name,
            sampler=sampler,
            scheduler=scheduler,
        )
        result_image = self._run_workflow(workflow)
        return GenerateResult(image=result_image, seed=seed, model=model_name)

    def _run_workflow(self, workflow: dict[str, Any]) -> Image.Image:
        prompt_id = self._queue_prompt(workflow)
        history = self._wait_for_history(prompt_id)
        image_meta = _extract_output_image(history)
        raw = self._download_image(image_meta)
        return Image.open(BytesIO(raw)).convert("RGB")

    def _queue_prompt(self, workflow: dict[str, Any]) -> str:
        with self._client() as client:
            response = client.post(
                "/prompt",
                json={"prompt": workflow, "client_id": self.client_id},
            )
            if response.status_code != 200:
                raise ComfyUIError(f"ComfyUI 拒絕工作流：{response.text}")
            payload = response.json()
            if "error" in payload:
                raise ComfyUIError(str(payload["error"]))
            prompt_id = payload.get("prompt_id")
            if not prompt_id:
                raise ComfyUIError("ComfyUI 未回傳 prompt_id")
            return prompt_id

    def _wait_for_history(self, prompt_id: str) -> dict[str, Any]:
        deadline = time.time() + self.timeout
        with self._client() as client:
            while time.time() < deadline:
                response = client.get(f"/history/{prompt_id}")
                response.raise_for_status()
                payload = response.json()
                if prompt_id in payload:
                    entry = payload[prompt_id]
                    status = entry.get("status", {})
                    if status.get("status_str") == "error":
                        messages = status.get("messages", [])
                        raise ComfyUIError(f"ComfyUI 生成失敗：{messages}")
                    return entry
                time.sleep(1.0)
        raise ComfyUIError(f"ComfyUI 逾時（>{self.timeout}s），請確認 GPU 負載與模型大小")

    def _download_image(self, meta: ComfyUIImage) -> bytes:
        with self._client() as client:
            response = client.get(
                "/view",
                params={
                    "filename": meta.filename,
                    "subfolder": meta.subfolder,
                    "type": meta.image_type,
                },
            )
            response.raise_for_status()
            return response.content


def _extract_output_image(history: dict[str, Any]) -> ComfyUIImage:
    outputs = history.get("outputs", {})
    for node_output in outputs.values():
        images = node_output.get("images") or []
        if images:
            first = images[0]
            return ComfyUIImage(
                filename=first["filename"],
                subfolder=first.get("subfolder", ""),
                image_type=first.get("type", "output"),
            )
    raise ComfyUIError("ComfyUI 完成但沒有輸出圖片")


def _build_txt2img_workflow(
    *,
    prompt: str,
    negative_prompt: str,
    width: int,
    height: int,
    steps: int,
    cfg: float,
    seed: int,
    model: str,
    sampler: str,
    scheduler: str,
) -> dict[str, Any]:
    return {
        "4": {"class_type": "CheckpointLoaderSimple", "inputs": {"ckpt_name": model}},
        "5": {
            "class_type": "EmptyLatentImage",
            "inputs": {"width": width, "height": height, "batch_size": 1},
        },
        "6": {"class_type": "CLIPTextEncode", "inputs": {"text": prompt, "clip": ["4", 1]}},
        "7": {"class_type": "CLIPTextEncode", "inputs": {"text": negative_prompt, "clip": ["4", 1]}},
        "3": {
            "class_type": "KSampler",
            "inputs": {
                "seed": seed,
                "steps": steps,
                "cfg": cfg,
                "sampler_name": sampler,
                "scheduler": scheduler,
                "denoise": 1.0,
                "model": ["4", 0],
                "positive": ["6", 0],
                "negative": ["7", 0],
                "latent_image": ["5", 0],
            },
        },
        "8": {"class_type": "VAEDecode", "inputs": {"samples": ["3", 0], "vae": ["4", 2]}},
        "9": {
            "class_type": "SaveImage",
            "inputs": {"filename_prefix": "ComedyStudio", "images": ["8", 0]},
        },
    }


def _build_img2img_workflow(
    *,
    image_name: str,
    prompt: str,
    negative_prompt: str,
    denoise: float,
    steps: int,
    cfg: float,
    seed: int,
    model: str,
    sampler: str,
    scheduler: str,
) -> dict[str, Any]:
    return {
        "4": {"class_type": "CheckpointLoaderSimple", "inputs": {"ckpt_name": model}},
        "10": {"class_type": "LoadImage", "inputs": {"image": image_name}},
        "11": {"class_type": "VAEEncode", "inputs": {"pixels": ["10", 0], "vae": ["4", 2]}},
        "6": {"class_type": "CLIPTextEncode", "inputs": {"text": prompt, "clip": ["4", 1]}},
        "7": {"class_type": "CLIPTextEncode", "inputs": {"text": negative_prompt, "clip": ["4", 1]}},
        "3": {
            "class_type": "KSampler",
            "inputs": {
                "seed": seed,
                "steps": steps,
                "cfg": cfg,
                "sampler_name": sampler,
                "scheduler": scheduler,
                "denoise": denoise,
                "model": ["4", 0],
                "positive": ["6", 0],
                "negative": ["7", 0],
                "latent_image": ["11", 0],
            },
        },
        "8": {"class_type": "VAEDecode", "inputs": {"samples": ["3", 0], "vae": ["4", 2]}},
        "9": {
            "class_type": "SaveImage",
            "inputs": {"filename_prefix": "ComedyStudio", "images": ["8", 0]},
        },
    }
