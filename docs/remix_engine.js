function initRemixUI() {
  const proBox = document.getElementById("studioProBox");
  if (!proBox || document.getElementById("remixPanel")) return;

  const div = document.createElement("div");
  div.id = "remixPanel";
  div.style.cssText = "margin-top:14px;padding-top:12px;border-top:1px solid #1e293b;";
  div.innerHTML = `
    <div style="font-size:.78rem;font-weight:800;color:#ccff00;margin-bottom:6px;">4. REMIX DE .ZIP EXTERNO & ESCUDOS EM LOTE</div>
    <div style="display:flex;gap:6px;flex-wrap:wrap;">
      <label style="flex:1;min-width:130px;background:#161d31;border:1px dashed #ccff00;color:#ccff00;text-align:center;padding:9px;font-size:.75rem;font-weight:800;cursor:pointer;">
        📂 MESCLAR .ZIP EXTERNO
        <input type="file" accept=".zip" onchange="importarZipExterno(this)" style="display:none;">
      </label>
      <label style="flex:1;min-width:130px;background:#161d31;border:1px dashed #00f0ff;color:#00f0ff;text-align:center;padding:9px;font-size:.75rem;font-weight:800;cursor:pointer;">
        🖼️ ESCUDOS EM LOTE (MULTI)
        <input type="file" accept="image/*" multiple onchange="importarEscudosLote(this)" style="display:none;">
      </label>
    </div>
    <div id="remixStatus" style="margin-top:6px;font-size:.74rem;color:#94a3b8;"></div>
  `;
  proBox.appendChild(div);
}

window.importarEscudosLote = async function(input) {
  const files = Array.from(input.files || []);
  if (!files.length) return;
  const st = document.getElementById("remixStatus");
  st.textContent = "⏳ Processando " + files.length + " escudos...";
  let ok = 0;

  for (const f of files) {
    const m = f.name.match(/^(\d+)/);
    if (!m) continue;
    const id = m[1];
    await new Promise(res => {
      const img = new Image();
      img.onload = () => {
        const cv = document.createElement("canvas");
        cv.width = 256; cv.height = 256;
        cv.getContext("2d").drawImage(img, 0, 0, 256, 256);
        cv.toBlob(async b => {
          window.STUDIO_EXT.logos[id] = new Uint8Array(await b.arrayBuffer());
          ok++; res();
        }, "image/png");
      };
      img.onerror = () => res();
      img.src = URL.createObjectURL(f);
    });
  }
  if (typeof atualizarResumoPro === "function") atualizarResumoPro();
  st.innerHTML = `<span style="color:#ccff00;font-weight:800;">✅ ${ok} escudos vinculados por ID e convertidos para 256x256!</span>`;
};

window.importarZipExterno = async function(input) {
  const file = input.files && input.files[0];
  if (!file) return;
  const st = document.getElementById("remixStatus");
  st.textContent = "⏳ Lendo estrutura do .ZIP externo...";

  try {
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
    const z = await window._RealJSZip.loadAsync(file);
    let qtdP = 0, qtdL = 0;

    if (z.files["players.csv"]) {
      const txt = await z.files["players.csv"].async("string");
      txt.split(/\r?\n/).forEach(l => {
        const idx = l.indexOf(",");
        if (idx > 0) {
          const nm = l.slice(idx + 1).trim();
          if (nm && nm !== "Name") { window.STUDIO_EXT.customPlayers.push(nm); qtdP++; }
        }
      });
    }
    for (const [path, entry] of Object.entries(z.files)) {
      if (!entry.dir && path.startsWith("club_logos/") && path.toLowerCase().endsWith(".png")) {
        const id = path.split("/").pop().replace(/\.png$/i, "");
        if (id) { window.STUDIO_EXT.logos[id] = await entry.async("uint8array"); qtdL++; }
      }
    }
    if (typeof atualizarResumoPro === "function") atualizarResumoPro();
    st.innerHTML = `<span style="color:#ccff00;font-weight:800;">✅ Remix concluído: +${qtdP} jogadores e +${qtdL} escudos mesclados!</span>`;
  } catch (e) {
    st.innerHTML = `<span style="color:#ff2a5f;">❌ Erro ao ler .ZIP: ${e.message}</span>`;
  }
};

document.addEventListener("DOMContentLoaded", initRemixUI);
setTimeout(initRemixUI, 800);
