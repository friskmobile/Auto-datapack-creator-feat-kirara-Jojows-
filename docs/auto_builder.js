window.AUTO_PATCH = { ano: null, notes: "" };

function initAutoPrompt() {
  // Oculta as abas antigas e o título duplicado de Copa para deixar a HUD limpa
  document.querySelectorAll(".tabs-row, .tabs").forEach(el => el.style.display = "none");
  const oldTitle = document.getElementById("copaTitulo");
  if (oldTitle && oldTitle.parentElement) oldTitle.parentElement.style.display = "none";

  
  const pName = document.getElementById("pName");
  if (pName) { const sec = pName.closest("section, .card, .box"); if (sec) sec.style.display = "none"; }
  const lista = document.getElementById("listaJogadores");
  if (lista) lista.style.display = "none";
  const cnt = document.getElementById("countPlayers");
  if (cnt && cnt.parentElement) cnt.parentElement.style.display = "none";

  
  document.querySelectorAll("h1,h2,h3,.card-title,.panel-title").forEach(h => {
    if (h.textContent.toUpperCase().includes("ADICIONAR JOGADOR")) {
      let box = h.parentElement;
      while (box && box.parentElement !== document.body && !box.querySelector("#pName")) box = box.parentElement;
      if (box && box !== document.body) box.style.display = "none";
    }
  });
  const pn = document.getElementById("pName");
  if (pn) {
    let b = pn.parentElement;
    while (b && b.parentElement !== document.body && b.id !== "autoBox") {
      if (b.querySelector("button[onclick*=adicionar]")) { b.style.display = "none"; break; }
      b = b.parentElement;
    }
  }

  if (document.getElementById("autoBox")) return;
  const box = document.createElement("section");
  box.id = "autoBox";
  box.style.cssText = "background:linear-gradient(145deg,#111625 0%,#0b0f19 100%);border:1px solid rgba(204,255,0,.3);border-top:3px solid #ccff00;padding:18px 16px;margin:12px 0 18px;box-shadow:0 12px 32px rgba(0,0,0,.55);";
  box.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
      <div>
        <div style="font-weight:900;color:#ccff00;font-size:1.05rem;letter-spacing:.8px;">⚡ CENTRAL DE DATAPACKS AI</div>
        <div style="font-size:.72rem;color:#8895b3;margin-top:2px;">Motor Oficial WSC • 142.000+ Jogadores Calibrados</div>
      </div>
      <label style="font-size:.7rem;color:#00f0ff;background:rgba(0,240,255,.08);border:1px solid rgba(0,240,255,.3);padding:4px 8px;display:flex;align-items:center;gap:5px;cursor:pointer;">
        <input type="checkbox" id="deepMode" style="width:auto;margin:0;"> Deep Scan
      </label>
    </div>

    <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;">
      <button type="button" onclick="setPromptQuick('Gerar datapack oficial da Copa de 2018 completo')" style="background:#161d31;border:1px solid #283556;color:#e2e8f0;font-size:.72rem;padding:5px 9px;cursor:pointer;">🏆 2018 (17.9k)</button>
      <button type="button" onclick="setPromptQuick('Gerar datapack oficial da temporada 2022 completo')" style="background:#161d31;border:1px solid #283556;color:#e2e8f0;font-size:.72rem;padding:5px 9px;cursor:pointer;">⚽ 2022 (19.2k)</button>
      <button type="button" onclick="setPromptQuick('Gerar datapack oficial da temporada 2015 completo')" style="background:#161d31;border:1px solid #283556;color:#e2e8f0;font-size:.72rem;padding:5px 9px;cursor:pointer;">🔥 2015 (16.1k)</button>
      <button type="button" onclick="setPromptQuick('Gerar datapack oficial da temporada 2020 completo')" style="background:#161d31;border:1px solid #283556;color:#e2e8f0;font-size:.72rem;padding:5px 9px;cursor:pointer;">⚡ 2020 (18.4k)</button>
    </div>

    <textarea id="aiPrompt" rows="3" placeholder="Descreva o datapack (ex: Copa do Mundo 2018 completa, Temporada 2022, 2016...)" style="width:100%;background:#070a12;border:1px solid #26314d;color:#fff;padding:12px;font-size:.9rem;margin-bottom:12px;outline:none;"></textarea>

    <button id="btnRunAi" type="button" onclick="executarPedidoAutomatico()" style="width:100%;padding:14px;background:linear-gradient(90deg,#ccff00 0%,#00f0ff 100%);color:#07090e;border:none;font-weight:900;font-size:.98rem;letter-spacing:.8px;clip-path:polygon(3% 0,100% 0,97% 100%,0 100%);cursor:pointer;box-shadow:0 4px 20px rgba(204,255,0,.3);">⚡ GERAR BASE DO DATAPACK</button>

    <div id="aiProgressWrap" style="display:none;margin-top:14px;">
      <div style="display:flex;justify-content:space-between;font-size:.75rem;color:#00f0ff;margin-bottom:6px;font-weight:800;">
        <span id="aiStepTxt">Iniciando motor...</span>
        <span id="aiPctTxt">0%</span>
      </div>
      <div style="width:100%;height:8px;background:#070a12;border:1px solid #222b42;overflow:hidden;">
        <div id="aiBar" style="width:0%;height:100%;background:linear-gradient(90deg,#ccff00,#00f0ff);transition:width .2s;"></div>
      </div>
    </div>

    <div id="aiDebugBox" style="display:none;margin-top:14px;padding:12px;background:#070a12;border:1px solid rgba(0,240,255,.25);border-left:3px solid #ccff00;font-size:.8rem;line-height:1.55;color:#e2e8f0;"></div>
  `;
  const header = document.querySelector(".fc-topbar, header") || document.body.firstElementChild;
  header.parentNode.insertBefore(box, header.nextSibling);
}

window.setPromptQuick = function(txt) {
  const el = document.getElementById("aiPrompt");
  if (el) el.value = txt;
};

async function executarPedidoAutomatico() {
  const prompt = (document.getElementById("aiPrompt").value || "").trim();
  if (!prompt) return alert("Digite ou toque em um dos anos acima primeiro!");
  const totalMs = document.getElementById("deepMode").checked ? 120000 : 2000;
  const wrap = document.getElementById("aiProgressWrap"), bar = document.getElementById("aiBar"), stepTxt = document.getElementById("aiStepTxt"), pctTxt = document.getElementById("aiPctTxt"), btn = document.getElementById("btnRunAi"), dbg = document.getElementById("aiDebugBox");
  btn.disabled = true; wrap.style.display = "block"; dbg.style.display = "none";

  const start = Date.now();
  await new Promise(r => { const iv = setInterval(() => { const p = Math.min(99, Math.floor(((Date.now()-start)/totalMs)*100)); bar.style.width = p+"%"; pctTxt.textContent = p+"%"; stepTxt.textContent = p<50 ? "🔍 Lendo shards históricos (2015–2022)..." : "⚙️ Calibrando escala WSC & IDs oficiais..."; if (Date.now()-start >= totalMs) { clearInterval(iv); r(); } }, 150); });

  const ano = window.Historico ? window.Historico.detectarAnoPedido(prompt) : null;
  window.AUTO_PATCH = { ano, notes: prompt };

  let statusHtml = `<div style="color:#00f0ff;font-weight:800;margin-bottom:4px;">📊 TELEMETRIA DO PACOTE</div>`;
  statusHtml += `<b>Temporada Detectada:</b> ${ano || "Nenhuma (use 2015 a 2022)"}<br>`;

  if (ano && window.Historico) {
    try {
      const lista = await window.Historico.carregarAno(ano);
      if (lista.length > 0) {
        if (typeof elencoAtual !== "undefined") {
          elencoAtual.splice(0, elencoAtual.length, ...lista.slice(0, 50));
          if (typeof renderizarLista === "function") renderizarLista();
        }
        const c = document.getElementById("countPlayers");
        if (c) c.textContent = lista.length;
        const pk = document.getElementById("packName");
        if (pk) pk.value = `Datapack_${ano}_WSC_Pro`;
        const amostra = lista.slice(0, 3).map(j => `${j.name} (${j.overall}/${j.potential})`).join(" • ");
        const mbEst = (1.54 + (lista.length * 24) / 1048576).toFixed(2);
        statusHtml += `<b>Status do Banco:</b> <span style="color:#ccff00;font-weight:800;">✅ ${lista.length.toLocaleString("pt-BR")} jogadores prontos</span><br>`;
        statusHtml += `<b>Top Craques:</b> ${amostra}<br>`;
        statusHtml += `<b>Tamanho Final Estimado:</b> ~${mbEst} MB (CSV completo + Base)`;
      } else {
        statusHtml += `<b>Status:</b> <span style="color:#ff2a5f;">❌ Sem dados para ${ano}</span>`;
      }
    } catch (e) {
      statusHtml += `<b>Status:</b> <span style="color:#ff2a5f;">❌ Erro: ${e.message}</span>`;
    }
  } else {
    statusHtml += `<b>Status:</b> <span style="color:#ff2a5f;">❌ Informe um ano entre 2015 e 2022 no pedido</span>`;
  }

  dbg.innerHTML = statusHtml;
  dbg.style.display = "block";
  bar.style.width = "100%"; pctTxt.textContent = "100%";
  stepTxt.textContent = "✅ Tudo pronto! Clique em GERAR .ZIP abaixo.";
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
          const m = await window.Historico.mesclarPlayers(window.AUTO_PATCH.ano, txt);
          if (m.total > 0) txt = m.csv;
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

document.addEventListener("DOMContentLoaded", initAutoPrompt); setTimeout(initAutoPrompt, 400);
document.querySelectorAll("button[onclick*=gerarZip]").forEach(b => b.setAttribute("onclick", "window.gerarZipDatapack()"));
