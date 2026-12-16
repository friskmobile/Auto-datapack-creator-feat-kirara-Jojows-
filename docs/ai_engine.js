window.AI_BRAIN = {
  workerUrl: "https://" + ["wsc-ai-brain", "davimk2025", "workers", "dev"].join(".") + "/",
  getKey: () => "proxy",
  includeAllLogos: () => true,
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
    <span style="font-size:.72rem;color:#00f0ff;font-weight:800;">🛡️ 4.689 ESCUDOS INCLUSOS</span>
  `;
  const ta = document.getElementById("aiPrompt");
  if (ta) autoBox.insertBefore(bar, ta);
  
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
