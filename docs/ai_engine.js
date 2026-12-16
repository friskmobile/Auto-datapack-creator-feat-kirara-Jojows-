window.AI_BRAIN = {
  workerUrl: "https://" + ["wsc-ai-brain", "davimk2025", "workers", "dev"].join(".") + "/",
  getKey: () => "proxy",
  includeAllLogos: () => localStorage.getItem("wsc_all_logos") === "1",
  setIncludeAllLogos: v => localStorage.setItem("wsc_all_logos", v ? "1" : "0")
};

function initAiKeyBar() {
  const autoBox = document.getElementById("autoBox");
  if (!autoBox || document.getElementById("aiKeyBar")) return;

  const bar = document.createElement("div");
  bar.id = "aiKeyBar";
  bar.style.cssText = "margin-bottom:10px;padding:8px 10px;background:#070a12;border:1px solid #1e293b;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;";
  bar.innerHTML = `
    <span style="font-size:.72rem;color:#ccff00;font-weight:800;">🧠 CLOUD IA ATIVA (GROQ LLAMA-3.3 70B)</span>
    <label style="font-size:.73rem;color:#cbd5e1;display:flex;align-items:center;gap:6px;cursor:pointer;">
      <input type="checkbox" id="chkAllLogos" onchange="window.AI_BRAIN.setIncludeAllLogos(this.checked)" style="width:auto;margin:0;">
      <span>🛡️ Incluir 4.689 escudos (~18 MB)</span>
    </label>
  `;
  const ta = document.getElementById("aiPrompt");
  if (ta) autoBox.insertBefore(bar, ta);
  document.getElementById("chkAllLogos").checked = window.AI_BRAIN.includeAllLogos();
}

window.consultarIaExterna = async function(pedido) {
  const r = await fetch(window.AI_BRAIN.workerUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ pedido })
  });
  if (!r.ok) throw new Error("Worker HTTP " + r.status);
  return await r.json();
};

document.addEventListener("DOMContentLoaded", initAiKeyBar);
setTimeout(initAiKeyBar, 650);
