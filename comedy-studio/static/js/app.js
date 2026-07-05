function setupTabs(container) {
  const tabs = container.querySelectorAll(".tab");
  const panels = container.parentElement.querySelectorAll(".tab-panel");

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const name = tab.dataset.tab;
      tabs.forEach((t) => t.classList.toggle("active", t === tab));
      panels.forEach((p) => p.classList.toggle("active", p.dataset.panel === name));
    });
  });
}

document.querySelectorAll("[data-tabs]").forEach(setupTabs);

const statusEl = document.getElementById("status");
const previewEl = document.getElementById("preview");
const placeholderEl = document.getElementById("placeholder");
const downloadEl = document.getElementById("download");

async function submitForm(form, endpoint, busyText = "處理中，笑點正在裝填…") {
  const button = form.querySelector("button[type=submit]");
  button.disabled = true;
  statusEl.textContent = busyText;

  try {
    const body = new FormData(form);
    const res = await fetch(endpoint, { method: "POST", body });
    const data = await res.json();
    if (!res.ok || !data.ok) {
      throw new Error(data.error || "處理失敗");
    }
    previewEl.src = `${data.url}?t=${Date.now()}`;
    previewEl.hidden = false;
    placeholderEl.hidden = true;
    downloadEl.href = data.url;
    downloadEl.hidden = false;
    const extra = data.model ? ` · 模型 ${data.model} · seed ${data.seed}` : "";
    statusEl.textContent = `完成！你的喜劇圖片已就緒 🎉${extra}`;
  } catch (err) {
    statusEl.textContent = `錯誤：${err.message}`;
  } finally {
    button.disabled = false;
  }
}

async function refreshComfyUIStatus() {
  const badge = document.getElementById("comfyui-badge");
  const datalist = document.getElementById("comfy-models");
  try {
    const res = await fetch("/api/comfyui/status");
    const data = await res.json();
    if (!data.available) {
      badge.textContent = "ComfyUI 離線 — 請在本機啟動";
      badge.className = "comfyui-badge offline";
      return;
    }
    badge.textContent = `ComfyUI 已連線 · ${data.default_model || data.url}`;
    badge.className = "comfyui-badge online";
    datalist.innerHTML = "";
    (data.models || []).forEach((model) => {
      const option = document.createElement("option");
      option.value = model;
      datalist.appendChild(option);
    });
  } catch {
    badge.textContent = "ComfyUI 狀態未知";
    badge.className = "comfyui-badge offline";
  }
}

refreshComfyUIStatus();

document.getElementById("form-card").addEventListener("submit", (e) => {
  e.preventDefault();
  submitForm(e.target, "/api/generate/card");
});

document.getElementById("form-prompt").addEventListener("submit", (e) => {
  e.preventDefault();
  submitForm(e.target, "/api/generate/prompt");
});

document.getElementById("form-meme").addEventListener("submit", (e) => {
  e.preventDefault();
  submitForm(e.target, "/api/edit/meme");
});

document.getElementById("form-filter").addEventListener("submit", (e) => {
  e.preventDefault();
  submitForm(e.target, "/api/edit/filter");
});

document.getElementById("form-bubble").addEventListener("submit", (e) => {
  e.preventDefault();
  submitForm(e.target, "/api/edit/bubble");
});

document.getElementById("form-emoji").addEventListener("submit", (e) => {
  e.preventDefault();
  submitForm(e.target, "/api/edit/emoji-rain");
});

document.getElementById("form-comfy-txt2img").addEventListener("submit", (e) => {
  e.preventDefault();
  submitForm(e.target, "/api/generate/comfyui/txt2img", "ComfyUI 生圖中，GPU 運轉中…");
});

document.getElementById("form-comfy-img2img").addEventListener("submit", (e) => {
  e.preventDefault();
  submitForm(e.target, "/api/generate/comfyui/img2img", "ComfyUI 改圖中，GPU 運轉中…");
});
