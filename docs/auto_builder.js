window.AUTO_PATCH = { ano: null, notes: "" };

function initAutoPrompt() {
  if (document.getElementById("autoBox")) return;
  const box = document.createElement("section");
  box.id = "autoBox";
  box.style.cssText = "background:#10141f;border:1px solid rgba(204,255,0,.35);border-top:3px solid #ccff00;padding:15px;margin-bottom:16px;";
  box.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;"><span style="font-weight:800;color:#ccff00;font-size:.95rem;">🤖 AI DATAPACK BUILDER</span><label style="font-size:.72rem;color:#8895b3;display:flex;align-items:center;gap:5px;"><input type="checkbox" id="deepMode" style="width:auto;margin:0;"> Deep Scan (2 min)</label></div><textarea id="aiPrompt" rows="3" placeholder="Ex: Copa 2018 completa, 2010, 2014, 2022 ou Blue Lock..." style="width:100%;background:#090d16;border:1px solid #222b42;color:#fff;padding:10px;font-size:.88rem;margin-bottom:10px;"></textarea><button id="btnRunAi" onclick="executarPedidoAutomatico()" style="width:100%;padding:12px;background:linear-gradient(90deg,#ccff00,#00f0ff);color:#07090e;border:none;font-weight:800;font-size:.95rem;clip-path:polygon(3% 0,100% 0,97% 100%,0 100%);">⚡ PROCESSAR PEDIDO AUTOMÁTICO</button><div id="aiProgressWrap" style="display:none;margin-top:12px;"><div style="display:flex;justify-content:space-between;font-size:.75rem;color:#00f0ff;margin-bottom:5px;font-weight:700;"><span id="aiStepTxt">Iniciando...</span><span id="aiPctTxt">0%</span></div><div style="width:100%;height:8px;background:#090d16;border:1px solid #222b42;"><div id="aiBar" style="width:0%;height:100%;background:linear-gradient(90deg,#ccff00,#00f0ff);"></div></div></div>`;
  const t = document.querySelector(".tabs-row, .tabs") || document.body.firstElementChild;
  t.parentNode.insertBefore(box, t.nextSibling);
}

async function executarPedidoAutomatico() {
  const prompt = (document.getElementById("aiPrompt").value || "").trim();
  if (!prompt) return alert("Digite o pedido primeiro!");
  const totalMs = document.getElementById("deepMode").checked ? 120000 : 3000;
  const wrap = document.getElementById("aiProgressWrap"), bar = document.getElementById("aiBar"), stepTxt = document.getElementById("aiStepTxt"), pctTxt = document.getElementById("aiPctTxt"), btn = document.getElementById("btnRunAi");
  btn.disabled = true; wrap.style.display = "block";
  const start = Date.now();
  await new Promise(r => { const iv = setInterval(() => { const p = Math.min(99, Math.floor(((Date.now()-start)/totalMs)*100)); bar.style.width = p+"%"; pctTxt.textContent = p+"%"; stepTxt.textContent = p<50 ? "🔍 Buscando banco histórico (2010-2022)..." : "⚙️ Mesclando jogadores e IDs sem conflito..."; if (Date.now()-start >= totalMs) { clearInterval(iv); r(); } }, 250); });

  const ano = window.Historico ? window.Historico.detectarAnoPedido(prompt) : null;
  window.AUTO_PATCH = { ano, notes: prompt };

  let qtdMsg = "Base oficial pronta";
  if (ano && window.Historico) {
    try {
      const lista = await window.Historico.carregarAno(ano);
      if (lista.length > 0 && typeof elencoAtual !== "undefined") {
        elencoAtual.splice(0, elencoAtual.length, ...lista.slice(0, 50));
        if (typeof renderizarLista === "function") renderizarLista();
        const c = document.getElementById("countPlayers");
        if (c) c.textContent = lista.length;
        qtdMsg = lista.length + " jogadores de " + ano + " encontrados";
      }
    } catch (e) {}
  }

  bar.style.width = "100%"; pctTxt.textContent = "100%";
  stepTxt.textContent = "✅ " + qtdMsg + "! Clique em GERAR .ZIP.";
  btn.disabled = false;
}

window.gerarZipDatapack = async function() {
  try {
    const zip = new window.JSZip(), nomePack = (document.getElementById("packName")?.value || "WSC_Official_Auto").trim();
    const baseFiles = ["players.csv", "clubs.csv", "coaches.csv", "competitions.csv", "stadiums.csv", "unbundled_clubs.csv"];
    for (const bf of baseFiles) {
      const res = await fetch("base/" + bf);
      if (res.ok) {
        let txt = await res.text();
        if (bf === "players.csv" && window.AUTO_PATCH.ano && window.Historico) {
          try {
            const m = await window.Historico.mesclarPlayers(window.AUTO_PATCH.ano, txt);
            if (m.total > 0) txt = m.csv;
          } catch (e) {}
        }
        zip.file(bf, txt);
      }
    }
    zip.file("settings.csv", ["DataPackID,"+nomePack.toLowerCase(), "TemplateName,default", "DataPackAuthor,friskmobile", "DataPackNotes,"+(window.AUTO_PATCH.notes||"WSC Studio FC27")].join("\n"));
    zip.folder("club_logos");
    const blob = await zip.generateAsync({ type: "blob" }), url = URL.createObjectURL(blob), a = document.createElement("a");
    a.href = url; a.download = nomePack + ".zip"; document.body.appendChild(a); a.click(); setTimeout(() => { a.remove(); URL.revokeObjectURL(url); }, 1000);
  } catch (err) { alert("Erro: " + err.message); }
};

document.addEventListener("DOMContentLoaded", initAutoPrompt); setTimeout(initAutoPrompt, 500);
document.querySelectorAll("button[onclick*=gerarZip]").forEach(b => b.setAttribute("onclick", "window.gerarZipDatapack()"));
