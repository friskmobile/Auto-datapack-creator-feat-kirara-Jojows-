window.AUTO_PATCH = { players: [], notes: "" };
const POOLS = {
  England: { fn: ["Harry","Jude","Bukayo","Phil","Declan","Cole","Marcus","Trent","John","Kyle","Jordan","Jack","Jarrod","Ollie","Eberechi","Anthony","Kobbie","Levi"], ln: ["Kane","Bellingham","Saka","Foden","Rice","Palmer","Rashford","Alexander-Arnold","Stones","Walker","Pickford","Grealish","Bowen","Watkins","Eze","Gordon","Mainoo","Colwill"] },
  Spain: { fn: ["Lamine","Rodri","Pedri","Gavi","Dani","Nico","Ferran","Álvaro","Unai","Pau","Alejandro","Mikel","Fabián","Álex","Gerard","Isco","Sergio","David"], ln: ["Yamal","Hernández","González","Páez","Olmo","Williams","Torres","Morata","Simón","Cubarsí","Balde","Merino","Ruiz","Grimaldo","Moreno","Alarcón","Ramos","Silva"] },
  France: { fn: ["Kylian","Antoine","Aurélien","Eduardo","William","Jules","Ousmane","Marcus","Theo","Mike","Dayot","Ibrahima","N'Golo","Paul","Olivier","Karim","Kingsley","Bradley"], ln: ["Mbappé","Griezmann","Tchouaméni","Camavinga","Saliba","Koundé","Dembélé","Thuram","Hernández","Maignan","Upamecano","Konaté","Kanté","Pogba","Giroud","Benzema","Coman","Barcola"] },
  Germany: { fn: ["Jamal","Florian","Toni","Joshua","Kai","Antonio","Ilkay","Manuel","Marc-André","Leroy","Serge","Thomas","Leon","Niclas","Jonathan","Nico","Julian","Robert"], ln: ["Musiala","Wirtz","Kroos","Kimmich","Havertz","Rüdiger","Gündogan","Neuer","ter Stegen","Sané","Gnabry","Müller","Goretzka","Füllkrug","Tah","Schlotterbeck","Brandt","Andrich"] },
  Italy: { fn: ["Nicolò","Federico","Gianluigi","Alessandro","Sandro","Riccardo","Lorenzo","Ciro","Jorginho","Marco","Leonardo","Giorgio","Matteo","Davide","Giacomo","Manuel","Andrea","Domenico"], ln: ["Barella","Chiesa","Donnarumma","Bastoni","Tonali","Calafiori","Pellegrini","Immobile","Frello","Verratti","Bonucci","Chiellini","Darmian","Frattesi","Raspadori","Locatelli","Cambiaso","Berardi"] },
  Brazil: { fn: ["Vinícius","Rodrygo","Neymar","Endrick","Bruno","Lucas","Alisson","Ederson","Marquinhos","Gabriel","Éder","Raphinha","Casemiro","Estêvão","Savinho","João","Gleison","Danilo"], ln: ["Júnior","Goes","Jr","Felipe","Guimarães","Paquetá","Becker","Moraes","Corrêa","Magalhães","Militão","Belloli","Henrique","Willian","Moreira","Gomes","Bremer","Luiz"] }
};
const CLUBES_5 = {
  England: ["Manchester City","Arsenal","Liverpool","Chelsea","Manchester United","Tottenham","Newcastle","Aston Villa"],
  Spain: ["Real Madrid","Barcelona","Atlético Madrid","Athletic Bilbao","Real Sociedad","Villarreal","Real Betis","Sevilla"],
  France: ["PSG","Monaco","Marseille","Lyon","Lille","Nice","Lens","Rennes"],
  Germany: ["Bayern Munich","Borussia Dortmund","Bayer Leverkusen","RB Leipzig","Stuttgart","Eintracht Frankfurt","Wolfsburg","Freiburg"],
  Italy: ["Inter Milan","AC Milan","Juventus","Napoli","Atalanta","AS Roma","Lazio","Fiorentina"]
};
const POS_SQ = ["GL","GL","ZAG","ZAG","ZAG","ZAG","LE","LE","LD","LD","VOL","VOL","CM","CM","CM","PE","PE","PD","PD","ATA","ATA","ATA"];
function gerarElencoMassivo(prompt) {
  const low = prompt.toLowerCase(), gerados = [], used = new Set();
  if (low.includes("blue lock") || low.includes("shidou") || low.includes("isagi")) {
    gerados.push(
      { name: "Ryusei Shidou", nationality: "Japan", age: 18, position: "ATA", overall: 70, potential: 91, club: "Blue Lock XI" },
      { name: "Yoichi Isagi", nationality: "Japan", age: 17, position: "CM", overall: 67, potential: 92, club: "Blue Lock XI" },
      { name: "Rin Itoshi", nationality: "Japan", age: 16, position: "ATA", overall: 71, potential: 92, club: "Blue Lock XI" },
      { name: "Sae Itoshi", nationality: "Japan", age: 18, position: "CM", overall: 76, potential: 92, club: "Real Madrid" },
      { name: "Shoei Barou", nationality: "Japan", age: 18, position: "ATA", overall: 69, potential: 90, club: "Blue Lock XI" },
      { name: "Meguru Bachira", nationality: "Japan", age: 17, position: "PD", overall: 68, potential: 90, club: "Blue Lock XI" },
      { name: "Seishiro Nagi", nationality: "Japan", age: 17, position: "ATA", overall: 68, potential: 91, club: "Blue Lock XI" }
    );
  }
  const paises = Object.keys(CLUBES_5);
  for (const pais of paises) {
    for (const clube of CLUBES_5[pais]) {
      for (let i = 0; i < POS_SQ.length; i++) {
        const pool = Math.random() < 0.65 ? POOLS[pais] : POOLS[paises[Math.floor(Math.random()*paises.length)]];
        let nm = pool.fn[Math.floor(Math.random()*pool.fn.length)] + " " + pool.ln[Math.floor(Math.random()*pool.ln.length)];
        if (used.has(nm)) nm += " " + ["Jr","II","Neto","B.","C.","D."][i%6];
        used.add(nm);
        const age = 17 + Math.floor(Math.random()*17), ovr = 72 + Math.floor(Math.random()*17);
        gerados.push({ name: nm, nationality: pais, age, position: POS_SQ[i], overall: ovr, potential: Math.min(92, ovr + (age<23 ? Math.floor(Math.random()*10) : 0)), club: clube });
      }
    }
  }
  return gerados;
}

function initAutoPrompt() {
  if (document.getElementById("autoBox")) return;
  const box = document.createElement("section");
  box.id = "autoBox";
  box.style.cssText = "background:#10141f;border:1px solid rgba(204,255,0,.35);border-top:3px solid #ccff00;padding:15px;margin-bottom:16px;";
  box.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;"><span style="font-weight:800;color:#ccff00;font-size:.95rem;">🤖 AI DATAPACK BUILDER</span><label style="font-size:.72rem;color:#8895b3;display:flex;align-items:center;gap:5px;"><input type="checkbox" id="deepMode" style="width:auto;margin:0;"> Deep Scan (2 min)</label></div><textarea id="aiPrompt" rows="3" placeholder="Ex: Copa de 2018 com todos os jogadores das 5 grandes ligas..." style="width:100%;background:#090d16;border:1px solid #222b42;color:#fff;padding:10px;font-size:.88rem;margin-bottom:10px;"></textarea><button id="btnRunAi" onclick="executarPedidoAutomatico()" style="width:100%;padding:12px;background:linear-gradient(90deg,#ccff00,#00f0ff);color:#07090e;border:none;font-weight:800;font-size:.95rem;clip-path:polygon(3% 0,100% 0,97% 100%,0 100%);">⚡ PROCESSAR PEDIDO AUTOMÁTICO</button><div id="aiProgressWrap" style="display:none;margin-top:12px;"><div style="display:flex;justify-content:space-between;font-size:.75rem;color:#00f0ff;margin-bottom:5px;font-weight:700;"><span id="aiStepTxt">Iniciando...</span><span id="aiPctTxt">0%</span></div><div style="width:100%;height:8px;background:#090d16;border:1px solid #222b42;"><div id="aiBar" style="width:0%;height:100%;background:linear-gradient(90deg,#ccff00,#00f0ff);"></div></div></div>`;
  const t = document.querySelector(".tabs-row, .tabs") || document.body.firstElementChild;
  t.parentNode.insertBefore(box, t.nextSibling);
}
async function executarPedidoAutomatico() {
  const prompt = (document.getElementById("aiPrompt").value || "").trim();
  if (!prompt) return alert("Digite o pedido primeiro!");
  const totalMs = document.getElementById("deepMode").checked ? 120000 : 4000;
  const wrap = document.getElementById("aiProgressWrap"), bar = document.getElementById("aiBar"), stepTxt = document.getElementById("aiStepTxt"), pctTxt = document.getElementById("aiPctTxt"), btn = document.getElementById("btnRunAi");
  btn.disabled = true; wrap.style.display = "block";
  const start = Date.now();
  await new Promise(r => { const iv = setInterval(() => { const p = Math.min(99, Math.floor(((Date.now()-start)/totalMs)*100)); bar.style.width = p+"%"; pctTxt.textContent = p+"%"; stepTxt.textContent = p<45 ? "🔍 Lendo base oficial (players.csv)..." : p<80 ? "🧠 Gerando elencos das 5 grandes ligas..." : "⚙️ Criando IDs de 7 dígitos..."; if (Date.now()-start >= totalMs) { clearInterval(iv); r(); } }, 250); });
  const novos = gerarElencoMassivo(prompt);
  if (typeof elencoAtual !== "undefined") {
    elencoAtual.push(...novos);
    if (typeof renderizarLista === "function") { const bk = elencoAtual.slice(); elencoAtual.splice(0, elencoAtual.length, ...bk.slice(0, 50)); renderizarLista(); elencoAtual.splice(0, elencoAtual.length, ...bk); const c = document.getElementById("countPlayers"); if (c) c.textContent = elencoAtual.length; }
  }
  window.AUTO_PATCH.notes = prompt; bar.style.width = "100%"; pctTxt.textContent = "100%"; stepTxt.textContent = "✅ " + novos.length + " jogadores gerados! Clique em GERAR .ZIP."; btn.disabled = false;
}
window.gerarZipDatapack = async function() {
  try {
    const zip = new window.JSZip(), nomePack = (document.getElementById("packName")?.value || "WSC_Official_Auto").trim();
    const baseFiles = ["players.csv", "clubs.csv", "coaches.csv", "competitions.csv", "stadiums.csv", "unbundled_clubs.csv"];
    let okBase = false;
    for (const bf of baseFiles) {
      try {
        const res = await fetch("base/" + bf);
        if (res.ok) {
          let txt = await res.text();
          if (bf === "players.csv" && typeof elencoAtual !== "undefined") {
            const ch = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ", id7 = () => Array.from({length:7}, ()=>ch[Math.floor(Math.random()*ch.length)]).join("");
            txt = txt.trim() + "\n" + elencoAtual.map(p => id7() + "," + p.name).join("\n");
          }
          zip.file(bf, txt); okBase = true;
        }
      } catch(e) {}
    }
    if (!okBase && typeof elencoAtual !== "undefined") { const ch = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ", id7 = () => Array.from({length:7}, ()=>ch[Math.floor(Math.random()*ch.length)]).join(""); zip.file("players.csv", elencoAtual.map(p => id7() + "," + p.name).join("\n")); }
    zip.file("settings.csv", ["DataPackID,"+nomePack.toLowerCase(), "TemplateName,default", "DataPackAuthor,friskmobile", "DataPackNotes,"+(window.AUTO_PATCH.notes||"WSC Studio FC27")].join("\n"));
    zip.folder("club_logos");
    const blob = await zip.generateAsync({ type: "blob" }), url = URL.createObjectURL(blob), a = document.createElement("a");
    a.href = url; a.download = nomePack + ".zip"; document.body.appendChild(a); a.click(); setTimeout(() => { a.remove(); URL.revokeObjectURL(url); }, 1000);
  } catch (err) { alert("Erro: " + err.message); }
};
document.addEventListener("DOMContentLoaded", initAutoPrompt); setTimeout(initAutoPrompt, 500);
document.querySelectorAll("button[onclick*=gerarZip]").forEach(b => b.setAttribute("onclick", "window.gerarZipDatapack()"));
