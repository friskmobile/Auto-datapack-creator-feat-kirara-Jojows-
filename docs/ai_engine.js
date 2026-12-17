window.AI_BRAIN = {
  workerUrl: "https://" + ["wsc-ai-brain", "davimk2025", "workers", "dev"].join(".") + "/",
  getKey: () => "proxy",
  includeAllLogos: () => true
};

function initAiKeyBar() {
  const autoBox = document.getElementById("autoBox");
  if (!autoBox || document.getElementById("aiKeyBar")) return;

  const bar = document.createElement("div");
  bar.id = "aiKeyBar";
  bar.style.cssText = "margin-bottom:10px;padding:8px 10px;background:#070a12;border:1px solid #1e293b;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;";
  bar.innerHTML = `
    <span style="font-size:.72rem;color:#ccff00;font-weight:800;">🧠 CLOUD IA • CRIADOR DE LIGAS & ELENCOS</span>
    <span style="font-size:.72rem;color:#00f0ff;font-weight:800;">🛡️ 4.123 ESCUDOS + LOGOS</span>
  `;
  const ta = document.getElementById("aiPrompt");
  if (ta) autoBox.insertBefore(bar, ta);
}

async function callWorker(pedido, modo = "auto") {
  const r = await fetch(window.AI_BRAIN.workerUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ pedido, modo })
  });
  if (!r.ok) { const t = await r.text(); throw new Error("Worker " + r.status + ": " + t.slice(0,80)); }
  return await r.json();
}

window.consultarIaExterna = async function(pedido) {
  const stepTxt = document.getElementById("aiStepTxt");
  const bar = document.getElementById("aiBar");
  const pctTxt = document.getElementById("aiPctTxt");

  // 1. Verifica se o pedido exige montar uma Liga/Campeonato inteiro
  const ehLiga = /\b(liga|campeonato|brasileir[aã]o|premier league|la liga|serie a|bundesliga|champions|libertadores|divis[aã]o|torneio)\b/i.test(pedido);
  if (ehLiga) {
    if (stepTxt) stepTxt.textContent = "🏆 Mapeando clubes e estrutura da liga inteira...";
    const plano = await callWorker(pedido, "plano_liga");
    if (plano && plano.isLeague && Array.isArray(plano.teams) && plano.teams.length > 1) {
      const allReplacements = [];
      const times = plano.teams.slice(0, 20);
      for (let i = 0; i < times.length; i++) {
        const t = times[i];
        const pct = Math.min(98, Math.round(((i + 1) / times.length) * 100));
        if (stepTxt) stepTxt.textContent = `🏟️ Montando time ${i + 1}/${times.length}: ${t.newClub || t.targetClub}...`;
        if (bar) bar.style.width = pct + "%";
        if (pctTxt) pctTxt.textContent = pct + "%";

        const subPedido = `Substitua os 18-22 jogadores reais do clube "${t.targetClub}" pelos jogadores do "${t.newClub}" (${t.tema || pedido}).`;
        try {
          const resTime = await callWorker(subPedido, "auto");
          if (resTime && Array.isArray(resTime.replacements)) {
            allReplacements.push(...resTime.replacements);
          }
        } catch (e) {}
      }
      return {
        packName: plano.packName || "Liga_Completa_WSC",
        replacements: allReplacements,
        clubRenames: times.map(t => ({ target: t.targetClub, newName: t.newClub })),
        coachRenames: times.map(t => ({ target: t.targetClub, newName: t.newCoach })),
        compRename: plano.competition || null
      };
    }
  }

  return await callWorker(pedido, "auto");
};

document.addEventListener("DOMContentLoaded", initAiKeyBar);
setTimeout(initAiKeyBar, 650);
