window._BUNDLE_CACHE = window._BUNDLE_CACHE || {};
async function fetchCachedBuf(url) {
  if (window._BUNDLE_CACHE[url]) return window._BUNDLE_CACHE[url];
  const r = await fetch(url);
  if (!r.ok) throw new Error("Falha ao carregar " + url + " (HTTP " + r.status + ")");
  const buf = r;
  window._BUNDLE_CACHE[url] = buf;
  return buf;
}
const cleanCsvVal = s => String(s || "").replace(/[\r\n,"']/g, " ").replace(/[^\x20-\x7E\u00C0-\u00FF]/g, "").replace(/\s+/g, " ").trim();
window.STUDIO_EXT = {
  logos: {},      // { "410": Uint8Array_PNG }
  edits: { players: {}, clubs: {}, coaches: {}, stadiums: {}, competitions: {} },
  customPlayers: [],
  baseCache: {}
};

// Suporte a dados binários (PNG) no window.JSZip nativo
if (window.JSZip && !window.JSZip.prototype._binPatched) {
  const origFile = window.JSZip.prototype.file;
  window.JSZip.prototype.file = function(n, c) {
    if (c instanceof Uint8Array) { this.f.push({ n, d: c }); return this; }
    return origFile.call(this, n, c);
  };
  window.JSZip.prototype._binPatched = true;
}

async function carregarCsvBase(nome) {
  if (window.STUDIO_EXT.baseCache[nome]) return window.STUDIO_EXT.baseCache[nome];
  const r = await fetch("base/" + nome);
  const txt = r.ok ? await r.text() : "";
  const map = [];
  txt.split(/\r?\n/).forEach(l => {
    const idx = l.indexOf(",");
    if (idx > 0) map.push({ id: l.slice(0, idx).trim(), name: l.slice(idx + 1).trim() });
  });
  window.STUDIO_EXT.baseCache[nome] = map;
  return map;
}

window.importarEscudoPng = async function(input) {
  const clubId = (document.getElementById("logoClubId")?.value || "").trim();
  if (!clubId) return alert("Digite o ID do clube primeiro (ex: 410 para Flamengo, 9901 para Blue Lock XI)!");
  const file = input.files && input.files[0];
  if (!file) return;

  const img = new Image();
  img.onload = () => {
    const cv = document.createElement("canvas");
    cv.width = 256; cv.height = 256;
    const ctx = cv.getContext("2d");
    ctx.clearRect(0, 0, 256, 256);
    ctx.drawImage(img, 0, 0, 256, 256);
    cv.toBlob(async blob => {
      const buf = new Uint8Array(await blob.arrayBuffer());
      window.STUDIO_EXT.logos[clubId] = buf;
      atualizarResumoPro();
      alert("✅ Escudo " + clubId + ".png (256x256) pronto para o .ZIP!");
    }, "image/png");
  };
  img.src = URL.createObjectURL(file);
};

window.buscarNaBaseOficial = async function() {
  const tipo = document.getElementById("editTipo").value;
  const termo = (document.getElementById("editBusca").value || "").trim().toLowerCase();
  const resDiv = document.getElementById("editResultados");
  if (termo.length < 2) { resDiv.innerHTML = "<span style='color:#8895b3'>Digite pelo menos 2 letras...</span>"; return; }

  const lista = await carregarCsvBase(tipo + ".csv");
  const achados = lista.filter(x => x.name.toLowerCase().includes(termo) || x.id.toLowerCase() === termo).slice(0, 8);
  if (!achados.length) { resDiv.innerHTML = "<span style='color:#ff2a5f'>Nenhum registro encontrado em " + tipo + ".csv</span>"; return; }

  resDiv.innerHTML = achados.map(item => `
    <div style="display:flex;gap:6px;align-items:center;margin-top:6px;background:#090d16;padding:6px;border-left:2px solid #00f0ff;">
      <span style="font-size:.72rem;color:#ccff00;font-weight:800;min-width:54px;">${item.id}</span>
      <input id="inp_${tipo}_${item.id}" value="${(window.STUDIO_EXT.edits[tipo][item.id] || item.name).replace(/"/g,'&quot;')}" style="flex:1;margin:0;padding:5px 8px;font-size:.8rem;background:#10141f;border:1px solid #222b42;color:#fff;">
      <button type="button" onclick="salvarEdicaoId('${tipo}','${item.id}')" style="background:#ccff00;color:#07090e;border:none;padding:6px 10px;font-size:.72rem;font-weight:900;">OK</button>
    </div>
  `).join("");
};

window.salvarEdicaoId = function(tipo, id) {
  const val = (document.getElementById("inp_" + tipo + "_" + id)?.value || "").trim();
  if (!val) return;
  window.STUDIO_EXT.edits[tipo][id] = val;
  atualizarResumoPro();
};

window.addJogadorCustomPro = function() {
  const nome = (document.getElementById("custPName")?.value || "").trim();
  if (!nome) return alert("Digite o nome do jogador!");
  window.STUDIO_EXT.customPlayers.push(nome);
  document.getElementById("custPName").value = "";
  atualizarResumoPro();
};

function atualizarResumoPro() {
  const el = document.getElementById("proStatsBar");
  if (!el) return;
  const nLogos = Object.keys(window.STUDIO_EXT.logos).length;
  const nEdits = Object.values(window.STUDIO_EXT.edits).reduce((acc, o) => acc + Object.keys(o).length, 0);
  const nCust = window.STUDIO_EXT.customPlayers.length;
  el.textContent = `🛡️ Escudos: ${nLogos} • ✏️ Edições de ID: ${nEdits} • ➕ Jogadores Extras: ${nCust}`;
}

function initStudioProUI() {
  if (document.getElementById("studioProBox")) return;
  const box = document.createElement("section");
  box.id = "studioProBox";
  box.style.cssText = "background:#0e1320;border:1px solid rgba(0,240,255,.3);border-top:3px solid #00f0ff;padding:16px;margin-bottom:18px;";
  box.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
      <span style="font-weight:900;color:#00f0ff;font-size:.98rem;letter-spacing:.6px;">🛠️ ESTÚDIO AVANÇADO (ESCUDOS & BASE)</span>
    </div>
    <div id="proStatsBar" style="font-size:.74rem;color:#ccff00;background:#070a12;padding:6px 10px;border-left:2px solid #ccff00;margin-bottom:12px;">🛡️ Escudos: 0 • ✏️ Edições de ID: 0 • ➕ Jogadores Extras: 0</div>

    <div style="margin-bottom:14px;padding-bottom:12px;border-bottom:1px solid #1e293b;">
      <div style="font-size:.78rem;font-weight:800;color:#e2e8f0;margin-bottom:6px;">1. IMPORTAR ESCUDO PNG (256x256 AUTO)</div>
      <div style="display:flex;gap:6px;align-items:center;">
        <input id="logoClubId" placeholder="ID Clube (ex: 410)" style="width:38%;margin:0;padding:9px;font-size:.82rem;">
        <label style="flex:1;background:#161d31;border:1px dashed #00f0ff;color:#00f0ff;text-align:center;padding:9px;font-size:.78rem;font-weight:800;cursor:pointer;">
          📁 ESCOLHER PNG
          <input type="file" accept="image/png,image/jpeg,image/webp" onchange="importarEscudoPng(this)" style="display:none;">
        </label>
      </div>
    </div>

    <div style="margin-bottom:14px;padding-bottom:12px;border-bottom:1px solid #1e293b;">
      <div style="font-size:.78rem;font-weight:800;color:#e2e8f0;margin-bottom:6px;">2. EDITAR CLUBES, LIGAS, TÉCNICOS E ESTÁDIOS</div>
      <div style="display:flex;gap:6px;">
        <select id="editTipo" style="width:42%;margin:0;padding:9px;font-size:.8rem;">
          <option value="clubs">Clubes</option>
          <option value="competitions">Ligas/Copas</option>
          <option value="coaches">Técnicos</option>
          <option value="stadiums">Estádios</option>
          <option value="players">Jogadores</option>
        </select>
        <input id="editBusca" oninput="buscarNaBaseOficial()" placeholder="Buscar nome ou ID..." style="flex:1;margin:0;padding:9px;font-size:.82rem;">
      </div>
      <div id="editResultados" style="margin-top:6px;font-size:.78rem;"></div>
    </div>

    <div>
      <div style="font-size:.78rem;font-weight:800;color:#e2e8f0;margin-bottom:6px;">3. ADICIONAR JOGADOR AVULSO RÁPIDO</div>
      <div style="display:flex;gap:6px;">
        <input id="custPName" placeholder="Nome completo do jogador..." style="flex:1;margin:0;padding:9px;font-size:.82rem;">
        <button type="button" onclick="addJogadorCustomPro()" style="background:#00f0ff;color:#07090e;border:none;padding:0 14px;font-weight:900;font-size:.8rem;">+ ADD</button>
      </div>
    </div>
  `;
  const autoBox = document.getElementById("autoBox");
  if (autoBox) autoBox.parentNode.insertBefore(box, autoBox.nextSibling);
}

window.gerarZipDatapack = async function() {
  const btnZip = document.querySelector("button[onclick*=gerarZip]");
  try {
    const zip = new window.JSZip(), nomePack = (document.getElementById("packName")?.value || "WSC_Official_Pro").trim();
    const baseFiles = ["players.csv", "clubs.csv", "coaches.csv", "competitions.csv", "stadiums.csv", "unbundled_clubs.csv"];

    for (const bf of baseFiles) {
      const res = await fetch("base/" + bf);
      if (!res.ok) continue;
      let txt = await res.text();
      const tipo = bf.replace(".csv", "");
      const mapaEdits = window.STUDIO_EXT.edits[tipo] || {};

      // Aplica edições individuais de ID (clubes, ligas, técnicos, estádios, jogadores)
      if (Object.keys(mapaEdits).length > 0) {
        txt = txt.split(/\r?\n/).map(l => {
          const idx = l.indexOf(",");
          if (idx > 0) {
            const id = l.slice(0, idx).trim();
            if (mapaEdits[id]) return id + "," + mapaEdits[id].replace(/,/g, "");
          }
          return l;
        }).join("\n");
      }

      if (bf === "players.csv") {
        const todosNovos = [
          ...(window.AUTO_PATCH?.lista || []).map(p => p.name),
          ...window.STUDIO_EXT.customPlayers
        ];
        if (todosNovos.length > 0) {
          const used = new Set(txt.split(/\r?\n/).map(l => l.split(",")[0].trim()));
          const ch = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
          const genId = () => { let id; do { id = ch[Math.floor(Math.random()*26)] + Array.from({length:6},()=>ch[Math.floor(Math.random()*36)]).join(""); } while(used.has(id)); used.add(id); return id; };
          txt = txt.trim() + "\n" + todosNovos.map(nm => genId() + "," + nm.replace(/,/g, "")).join("\n") + "\n";
        }
      }

      if (bf === "clubs.csv" && (window.AUTO_PATCH?.clubesExtras || []).length > 0) {
        let maxId = 9000;
        txt.split(/\r?\n/).forEach(l => { const n = parseInt(l.split(",")[0], 10); if (!isNaN(n) && n > maxId) maxId = n; });
        const novosClubes = window.AUTO_PATCH.clubesExtras.map((c, i) => (maxId + i + 1) + "," + c).join("\n");
        txt = txt.trim() + "\n" + novosClubes + "\n";
      }

      zip.file(bf, txt);
    }

    zip.file("settings.csv", ["DataPackID,"+nomePack.toLowerCase(), "TemplateName,default", "DataPackAuthor,friskmobile", "DataPackNotes,"+(window.AUTO_PATCH?.notes || "WSC Studio v2.0 Pro")].join("\n"));
    zip.folder("club_logos");
    zip.folder("competition_logos");
    for (const [lid, b] of Object.entries(window.COMP_LOGOS || {})) zip.file("competition_logos/" + lid + ".png", b);
    if (typeof window.incluirTodosEscudosBase === "function") if (btnZip) btnZip.textContent = "⏳ 2/3 EMPACOTANDO 4.123 ESCUDOS...";
    await window.incluirTodosEscudosBase(zip);
    if (typeof window.incluirExtrasPro === "function") await window.incluirExtrasPro(zip);
    for (const [cid, pngBytes] of Object.entries(window.STUDIO_EXT.logos)) {
      zip.file("club_logos/" + cid + ".png", pngBytes);
    }

    if (btnZip) btnZip.textContent = "⏳ 3/3 FINALIZANDO .ZIP...";
    const blob = await zip.generateAsync({ type: "blob", compression: "STORE", streamFiles: true }), url = URL.createObjectURL(blob), a = document.createElement("a");
    a.href = url; a.download = nomePack + ".zip"; document.body.appendChild(a); a.click(); setTimeout(() => { a.remove(); URL.revokeObjectURL(url); }, 1000);
  } catch (err) { alert("Erro ao empacotar: " + err.message); }
};

document.addEventListener("DOMContentLoaded", initStudioProUI);
setTimeout(initStudioProUI, 600);
document.querySelectorAll("button[onclick*=gerarZip]").forEach(b => b.setAttribute("onclick", "window.gerarZipDatapack()"));

// Opção para incluir todos os escudos oficiais da base no .ZIP final
window.incluirTodosEscudosBase = async function(zip) {
  try {
    const r = await fetch("base/logos_index.json");
    
    const lista = await r.json();
    // Baixa em lotes de 50 para não travar a rede do celular
    for (let i = 0; i < lista.length; i += 50) {
      const lote = lista.slice(i, i + 50);
      await Promise.all(lote.map(async fn => {
        const id = fn.replace(".png", "");
        if (window.STUDIO_EXT.logos[id]) return; // mantém o escudo customizado se o usuário subiu um
        const imgRes = await fetch("base/club_logos/" + fn);
        if (imgRes.ok) {
          const buf = new Uint8Array(await imgRes.arrayBuffer());
          zip.file("club_logos/" + fn, buf);
        }
      }));
    }
  } catch (e) {}
};

// Substitui o download de 4.689 requests pelo bundle único ultra-rápido
window.incluirTodosEscudosBase = async function(zip) {
  try {
    const r = await fetchCachedBuf("base/logos_bundle.zip");
    
    const buf = r;
    const OrigZip = window.JSZip;
    if (!window._RealJSZip) {
      await new Promise((res, rej) => {
        const s = document.createElement("script");
        s.src = "https://" + ["cdnjs", "cloudflare", "com"].join(".") + "/ajax/libs/jszip/3.10.1/jszip.min.js";
        s.onload = () => { window._RealJSZip = window.JSZip; window.JSZip = OrigZip; res(); };
        s.onerror = rej;
        document.head.appendChild(s);
      });
    }
    const bundle = await window._RealJSZip.loadAsync(buf);
    for (const [fn, entry] of Object.entries(bundle.files)) {
      if (entry.dir) continue;
      const id = fn.replace(/\.png$/i, "");
      if (window.STUDIO_EXT.logos[id]) continue;
      zip.file("club_logos/" + fn, await entry.async("uint8array"));
    }
  } catch (e) {}
};

window.incluirExtrasPro = async function(zip) {
  try {
    const r = await fetchCachedBuf("base/extras_bundle.zip");
    
    const bundle = await window._RealJSZip.loadAsync(r);
    for (const [path, entry] of Object.entries(bundle.files)) {
      if (entry.dir || path.split("/").pop().startsWith(".")) continue;
      zip.file(path, await entry.async("uint8array"));
    }
  } catch (e) {}
};

// Garante que o botão verde sempre use a função completa com os bundles de escudos e logos
setInterval(() => {
  const b = document.querySelector("button[onclick*=gerarZip], #btnDownloadZip");
  if (b && b.getAttribute("data-v22") !== "1") {
    b.setAttribute("data-v22", "1");
    b.onclick = (e) => { e.preventDefault(); window.gerarZipDatapack(); };
  }
}, 400);
