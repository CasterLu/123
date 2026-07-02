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

async function submitForm(form, endpoint) {
  const button = form.querySelector("button[type=submit]");
  button.disabled = true;
  statusEl.textContent = "處理中，笑點正在裝填…";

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
    statusEl.textContent = "完成！你的喜劇圖片已就緒 🎉";
  } catch (err) {
    statusEl.textContent = `錯誤：${err.message}`;
  } finally {
    button.disabled = false;
  }
}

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
