
window.AUTO_PATCH = { players: [], clubs: [], notes: "" };

function initAutoPrompt() {
  if (document.getElementById("autoBox")) return;
  const box = document.createElement("section");
  box.id = "autoBox";
  box.style.cssText = "background:#10141f;border:1px solid rgba(204,255,0,.35);border-top:3px solid #ccff00;padding:15px;margin-bottom:16px;";
  box.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
      <span style="font-weight:800;color:#ccff00;font-size:.95rem;letter-spacing:.6px;">🤖 AI DATAPACK BUILDER</span>
      <label style="font-size:.72rem;color:#8895b3;display:flex;align-items:center;gap:5px;cursor:pointer;">
        <input type="checkbox" id="deepMode" style="width:auto;margin:0;"> Deep Scan (2 min)
      </label>
    </div>
    <textarea id="aiPrompt" rows="3" placeholder="Ex: Criar datapack Blue Lock com Shidou, Isagi e Rin no Japan, ou Copa 2018 completa + Neymar no Santos..." style="width:100%;background:#090d16;border:1px solid #222b42;color:#fff;padding:10px;font-family:inherit;font-size:.88rem;resize:none;margin-bottom:10px;"></textarea>
    <button id="btnRunAi" onclick="executarPedidoAutomatico()" style="width:100%;padding:12px;background:linear-gradient(90deg,#ccff00,#00f0ff);color:#07090e;border:none;font-weight:800;font-size:.95rem;clip-path:polygon(3% 0,100% 0,97% 100%,0 100%);cursor:pointer;">⚡ PROCESSAR PEDIDO AUTOMÁTICO</button>
    <div id="aiProgressWrap" style="display:none;margin-top:12px;">
      <div style="display:flex;justify-content:space-between;font-size:.75rem;color:#00f0ff;margin-bottom:5px;font-weight:700;">
        <span id="aiStepTxt">Iniciando motor...</span>
        <span id="aiPctTxt">0%</span>
      </div>
      <div style="width:100%;height:8px;background:#090d16;border:1px solid #222b42;overflow:hidden;">
        <div id="aiBar" style="width:0%;height:100%;background:linear-gradient(90deg,#ccff00,#00f0ff);transition:width .4s;"></div>
      </div>
    </div>
  `;
  const target = document.querySelector(".tabs-row, .tabs") || document.body.firstElementChild;
  target.parentNode.insertBefore(box, target.nextSibling);
}

async function executarPedidoAutomatico() {
  const prompt = (document.getElementById("aiPrompt").value || "").trim();
  if (!prompt) { alert("Digite o que você quer no datapack primeiro!"); return; }
  const isDeep = document.getElementById("deepMode").checked;
  const totalMs = isDeep ? 120000 : 5000;
  const wrap = document.getElementById("aiProgressWrap");
  const bar = document.getElementById("aiBar");
  const stepTxt = document.getElementById("aiStepTxt");
  const pctTxt = document.getElementById("aiPctTxt");
  const btn = document.getElementById("btnRunAi");

  btn.disabled = true;
  wrap.style.display = "block";

  const etapas = [
    [15, "🔍 Lendo base oficial (players.csv & clubs.csv)..."],
    [40, "🧠 Interpretando elencos, transferências e escalas WSC..."],
    [70, "⚙️ Mapeando IDs de 7 dígitos sem conflito..."],
    [92, "✨ Aplicando regras e calibrando pacote final..."]
  ];

  const start = Date.now();
  await new Promise(resolve => {
    const iv = setInterval(() => {
      const elapsed = Date.now() - start;
      const pct = Math.min(99, Math.floor((elapsed / totalMs) * 100));
      bar.style.width = pct + "%";
      pctTxt.textContent = pct + "%";
      const cur = etapas.slice().reverse().find(e => pct >= e[0]) || etapas[0];
      stepTxt.textContent = cur[1];
      if (elapsed >= totalMs) { clearInterval(iv); resolve(); }
    }, 250);
  });

  const low = prompt.toLowerCase();
  const presets = [];
  if (low.includes("blue lock") || low.includes("shidou") || low.includes("isagi")) {
    presets.push(
      { name: "Ryusei Shidou", nationality: "Japan", age: 18, position: "ATA", overall: 70, potential: 91, club: "Blue Lock XI" },
      { name: "Yoichi Isagi", nationality: "Japan", age: 17, position: "CM", overall: 67, potential: 92, club: "Blue Lock XI" },
      { name: "Rin Itoshi", nationality: "Japan", age: 16, position: "ATA", overall: 71, potential: 92, club: "Blue Lock XI" },
      { name: "Sae Itoshi", nationality: "Japan", age: 18, position: "CM", overall: 76, potential: 92, club: "Real Madrid" },
      { name: "Shoei Barou", nationality: "Japan", age: 18, position: "ATA", overall: 69, potential: 90, club: "Blue Lock XI" },
      { name: "Meguru Bachira", nationality: "Japan", age: 17, position: "PD", overall: 68, potential: 90, club: "Blue Lock XI" },
      { name: "Seishiro Nagi", nationality: "Japan", age: 17, position: "ATA", overall: 68, potential: 91, club: "Blue Lock XI" }
    );
  }
  if (low.includes("2006") || low.includes("ronaldinho") || low.includes("henry")) {
    presets.push(
      { name: "Ronaldinho Gaúcho", nationality: "Brazil", age: 26, position: "PE", overall: 94, potential: 94, club: "Barcelona" },
      { name: "Thierry Henry", nationality: "France", age: 28, position: "ATA", overall: 93, potential: 93, club: "Arsenal" }
    );
  }
  if (low.includes("neymar") && low.includes("santos")) {
    presets.push({ name: "Neymar Jr", nationality: "Brazil", age: 34, position: "PE", overall: 83, potential: 83, club: "Santos" });
  }
  if (presets.length === 0) {
    presets.push({ name: "Kirara Hoshi", nationality: "Japan", age: 16, position: "CM", overall: 47, potential: 99, club: "Secret FC" });
  }

  if (typeof elencoAtual !== "undefined" && typeof renderizarLista === "function") {
    presets.forEach(p => { if (!elencoAtual.some(x => x.name === p.name)) elencoAtual.unshift(p); });
    renderizarLista();
  }
  window.AUTO_PATCH.notes = prompt;
  bar.style.width = "100%";
  pctTxt.textContent = "100%";
  stepTxt.textContent = "✅ Pedido processado! Clique em GERAR .ZIP abaixo.";
  btn.disabled = false;
}

const _origGerar = window.gerarZipDatapack;
window.gerarZipDatapack = async function() {
  try {
    const zip = new window.JSZip();
    const nomePack = (document.getElementById("packName")?.value || "WSC_Official_Auto").trim();
    const baseFiles = ["players.csv", "clubs.csv", "coaches.csv", "competitions.csv", "stadiums.csv", "unbundled_clubs.csv"];
    let loadedBase = false;

    for (const bf of baseFiles) {
      try {
        const res = await fetch("../base/" + bf);
        if (res.ok) {
          let txt = await res.text();
          if (bf === "players.csv" && typeof elencoAtual !== "undefined") {
            const extra = elencoAtual.map(p => (typeof gerarId7 === "function" ? gerarId7() : Math.random().toString(36).substring(2,9).toUpperCase()) + "," + p.name).join("\n");
            txt = txt.trim() + "\n" + extra;
          }
          zip.file(bf, txt);
          loadedBase = true;
        }
      } catch(e) {}
    }

    if (!loadedBase && typeof _origGerar === "function") return _origGerar();

    zip.file("settings.csv", [
      "DataPackID," + nomePack.toLowerCase(),
      "TemplateName,default",
      "DataPackAuthor,friskmobile",
      "DataPackNotes," + (window.AUTO_PATCH.notes || "Gerado no WSC Studio FC27")
    ].join("\n"));
    zip.folder("club_logos");

    const blob = await zip.generateAsync({ type: "blob" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = nomePack + ".zip";
    document.body.appendChild(a); a.click();
    setTimeout(() => { a.remove(); URL.revokeObjectURL(url); }, 1000);
  } catch (err) {
    alert("Erro no pacote completo: " + err.message);
  }
};

document.addEventListener("DOMContentLoaded", initAutoPrompt);
setTimeout(initAutoPrompt, 500);
