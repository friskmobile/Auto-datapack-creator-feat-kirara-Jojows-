window.COMP_LOGOS = {};

function initCardStudioUI() {
  const proBox = document.getElementById("studioProBox");
  if (!proBox || document.getElementById("cardStudioPanel")) return;

  const div = document.createElement("div");
  div.id = "cardStudioPanel";
  div.style.cssText = "margin-top:14px;padding-top:12px;border-top:1px solid #1e293b;";
  div.innerHTML = `
    <div style="font-size:.78rem;font-weight:800;color:#00f0ff;margin-bottom:6px;">5. TROFÉUS (COMPETITION_LOGOS) & CARTA EA FC 27 PNG</div>
    <div style="display:flex;gap:6px;align-items:center;margin-bottom:10px;">
      <input id="compLogoId" placeholder="ID Liga (ex: 1)" style="width:38%;margin:0;padding:8px;font-size:.8rem;">
      <label style="flex:1;background:#161d31;border:1px dashed #ccff00;color:#ccff00;text-align:center;padding:8px;font-size:.75rem;font-weight:800;cursor:pointer;">
        🏆 IMPORTAR TROFÉU PNG
        <input type="file" accept="image/*" onchange="importarTrofeuPng(this)" style="display:none;">
      </label>
    </div>

    <div style="display:flex;gap:6px;margin-bottom:8px;">
      <input id="cardSearchInp" placeholder="Nome do jogador (ex: Neymar, Shidou)..." style="flex:1;margin:0;padding:8px;font-size:.8rem;">
      <input id="cardClubId" placeholder="ID Escudo" style="width:28%;margin:0;padding:8px;font-size:.8rem;">
      <button type="button" onclick="gerarCartaFc27()" style="background:#ccff00;color:#07090e;border:none;padding:0 10px;font-weight:900;font-size:.75rem;">🃏 CARTA</button>
    </div>
    <div id="cardPreviewWrap" style="display:none;text-align:center;margin-top:10px;">
      <canvas id="fcCardCanvas" width="320" height="440" style="max-width:210px;border:1px solid #ccff00;box-shadow:0 8px 24px rgba(0,0,0,.6);"></canvas><br>
      <button type="button" onclick="baixarCartaPng()" style="margin-top:6px;background:#00f0ff;color:#07090e;border:none;padding:7px 14px;font-weight:900;font-size:.75rem;">⬇️ BAIXAR CARTA PNG</button>
    </div>
  `;
  proBox.appendChild(div);
}

window.importarTrofeuPng = function(input) {
  const id = (document.getElementById("compLogoId")?.value || "").trim();
  if (!id) return alert("Digite o ID da liga/copa primeiro!");
  const f = input.files && input.files[0];
  if (!f) return;
  const img = new Image();
  img.onload = () => {
    const cv = document.createElement("canvas");
    cv.width = 256; cv.height = 256;
    cv.getContext("2d").drawImage(img, 0, 0, 256, 256);
    cv.toBlob(async b => {
      window.COMP_LOGOS[id] = new Uint8Array(await b.arrayBuffer());
      alert("✅ Troféu competition_logos/" + id + ".png pronto!");
    }, "image/png");
  };
  img.src = URL.createObjectURL(f);
};

window.gerarCartaFc27 = async function() {
  const q = (document.getElementById("cardSearchInp")?.value || "").trim().toLowerCase();
  if (!q) return alert("Digite o nome de um jogador!");
  const clubId = (document.getElementById("cardClubId")?.value || "410").trim();

  let jog = (window.AUTO_PATCH?.lista || []).find(j => j.name.toLowerCase().includes(q));
  if (!jog && window.Historico) {
    for (const yr of ["2022","2018","2014","2010"]) {
      try {
        const l = await window.Historico.carregarAno(yr);
        jog = l.find(j => j.name.toLowerCase().includes(q));
        if (jog) break;
      } catch (e) {}
    }
  }
  if (!jog) jog = { name: q.toUpperCase(), overall: 88, potential: 91, position: "ATA", nationality: "Brazil" };

  const cv = document.getElementById("fcCardCanvas"), ctx = cv.getContext("2d");
  const grad = ctx.createLinearGradient(0, 0, 320, 440);
  grad.addColorStop(0, "#1e293b"); grad.addColorStop(0.5, "#0f172a"); grad.addColorStop(1, "#020617");
  ctx.fillStyle = grad; ctx.fillRect(0, 0, 320, 440);

  ctx.strokeStyle = "#ccff00"; ctx.lineWidth = 5; ctx.strokeRect(8, 8, 304, 424);
  ctx.fillStyle = "#ccff00"; ctx.font = "900 54px sans-serif"; ctx.fillText(String(jog.overall), 28, 76);
  ctx.fillStyle = "#00f0ff"; ctx.font = "800 22px sans-serif"; ctx.fillText(String(jog.position || "ATA"), 32, 108);

  await new Promise(res => {
    const logo = new Image();
    logo.crossOrigin = "anonymous";
    logo.onload = () => { ctx.drawImage(logo, 28, 128, 56, 56); res(); };
    logo.onerror = () => res();
    logo.src = "base/club_logos/" + clubId + ".png";
  });

  ctx.fillStyle = "#ffffff"; ctx.font = "900 24px sans-serif"; ctx.textAlign = "center";
  ctx.fillText(jog.name.toUpperCase().slice(0, 18), 160, 290);
  ctx.fillStyle = "#94a3b8"; ctx.font = "700 15px sans-serif";
  ctx.fillText(`${jog.nationality || "World"} • WSC 2026.14`, 160, 322);
  ctx.fillStyle = "#ccff00"; ctx.font = "800 12px sans-serif";
  ctx.fillText("WSC STUDIO • EA FC 27 EDITION", 160, 405);
  ctx.textAlign = "left";

  document.getElementById("cardPreviewWrap").style.display = "block";
};

window.baixarCartaPng = function() {
  const cv = document.getElementById("fcCardCanvas");
  const a = document.createElement("a");
  a.href = cv.toDataURL("image/png");
  a.download = "WSC_Card_FC27.png";
  a.click();
};

document.addEventListener("DOMContentLoaded", initCardStudioUI);
setTimeout(initCardStudioUI, 900);
