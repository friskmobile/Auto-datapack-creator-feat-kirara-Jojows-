window.JSZip = class {
  constructor(){ this.f = []; }
  file(n, c){ this.f.push({ n, d: new TextEncoder().encode(c) }); }
  folder(n){ this.f.push({ n: n.endsWith("/") ? n : n + "/", d: new Uint8Array(0) }); }
  async generateAsync(){
    const enc = new TextEncoder(), parts = [], cd = []; let off = 0;
    const crc = b => { let c = -1; for(let i=0;i<b.length;i++){ c^=b[i]; for(let k=0;k<8;k++) c=(c>>>1)^(0xEDB88320&-(c&1)); } return (c^-1)>>>0; };
    for(const x of this.f){
      const fn = enc.encode(x.n), cs = crc(x.d), lh = new Uint8Array(30 + fn.length), lv = new DataView(lh.buffer);
      lv.setUint32(0,0x04034b50,1); lv.setUint16(4,20,1); lv.setUint32(14,cs,1); lv.setUint32(18,x.d.length,1); lv.setUint32(22,x.d.length,1); lv.setUint16(26,fn.length,1); lh.set(fn,30);
      parts.push(lh, x.d);
      const ch = new Uint8Array(46 + fn.length), cv = new DataView(ch.buffer);
      cv.setUint32(0,0x02014b50,1); cv.setUint16(4,20,1); cv.setUint16(6,20,1); cv.setUint32(16,cs,1); cv.setUint32(20,x.d.length,1); cv.setUint32(24,x.d.length,1); cv.setUint16(28,fn.length,1); cv.setUint32(42,off,1); ch.set(fn,46);
      cd.push(ch); off += lh.length + x.d.length;
    }
    const csz = cd.reduce((a,b)=>a+b.length,0), eocd = new Uint8Array(22), ev = new DataView(eocd.buffer);
    ev.setUint32(0,0x06054b50,1); ev.setUint16(8,this.f.length,1); ev.setUint16(10,this.f.length,1); ev.setUint32(12,csz,1); ev.setUint32(16,off,1);
    return new Blob([...parts, ...cd, eocd], { type: "application/zip" });
  }
};
let dbCopas = {};
let elencoAtual = [];
let copaSelecionada = '2018';

async function iniciarApp() {
  try {
    const res = await fetch('data/world_cups.json?v=' + Date.now());
    dbCopas = await res.json();
    document.getElementById('syncStatus').innerText = 'SYNC OK • v1.1';
    carregarCopa('2018');
  } catch (e) {
    document.getElementById('syncStatus').innerText = 'OFFLINE';
  }
}

function carregarCopa(ano, btn) {
  copaSelecionada = ano;
  if (btn) {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
  }
  const dados = dbCopas[ano];
  if (!dados) return;
  document.getElementById('copaTitulo').innerText = '🏆 ' + dados.title;
  document.getElementById('packName').value = 'Datapack_Copa_' + ano + '_WSC';
  elencoAtual = JSON.parse(JSON.stringify(dados.stars));
  renderizarLista();
}

function getOvrClass(ovr) {
  if (ovr >= 80) return 'ovr-gold';
  if (ovr >= 65) return 'ovr-silver';
  return 'ovr-bronze';
}

function renderizarLista() {
  const container = document.getElementById('listaJogadores');
  document.getElementById('countPlayers').innerText = elencoAtual.length;
  container.innerHTML = elencoAtual.map((p, i) => `
    <div class="player-card">
      <div class="ovr-box ${getOvrClass(p.overall)}">
        <span>${p.overall}</span>
        <span style="font-size:0.65rem;">${p.position}</span>
      </div>
      <div class="p-info">
        <div class="p-name">${p.name}</div>
        <div class="p-meta">${p.nationality} • ${p.age} anos • POT ${p.potential} • ${p.club || 'Custom FC'}</div>
      </div>
      <button class="btn-del" onclick="removerJogador(${i})">X</button>
    </div>
  `).join('');
}

function adicionarJogador() {
  const name = document.getElementById('pName').value.trim();
  const nationality = document.getElementById('pNac').value.trim() || 'Brazil';
  const age = parseInt(document.getElementById('pAge').value) || 18;
  const position = document.getElementById('pPos').value;
  const overall = Math.min(99, Math.max(1, parseInt(document.getElementById('pOvr').value) || 70));
  const potential = Math.min(99, Math.max(overall, parseInt(document.getElementById('pPot').value) || 85));

  if (!name) return alert('Digite o nome do jogador!');
  elencoAtual.unshift({ name, nationality, age, position, overall, potential, club: 'Custom FC' });
  document.getElementById('pName').value = '';
  renderizarLista();
}

function removerJogador(idx) {
  elencoAtual.splice(idx, 1);
  renderizarLista();
}

function gerarId7() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let id = '';
  for (let i = 0; i < 7; i++) id += chars[Math.floor(Math.random() * chars.length)];
  return id;
}

async function gerarZipDatapack() {
  try {
    if (typeof JSZip === "undefined") {
      alert("Erro: JSZip não carregou. Recarregue a página.");
      return;
    }
    if (copaSelecionada === "2018" && !elencoAtual.some(p => p.name === "Kirara Hoshi")) {
      elencoAtual.push({ name: "Kirara Hoshi", nationality: "Japan", age: 16, position: "CM", overall: 47, potential: 99, club: "Secret FC" });
      renderizarLista();
    }
    const zip = new JSZip();
    const nomePack = document.getElementById("packName").value.trim() || "WSC_Datapack";
    const modo = document.getElementById("packMode").value;

    zip.file("settings.csv", [
      "DataPackID," + nomePack.toLowerCase(),
      "TemplateName," + modo,
      "DataPackAuthor,friskmobile",
      "DataPackNotes,Copa " + copaSelecionada + " - Gerado no WSC Studio Mobile"
    ].join("\n"));

    let playersCsv = "";
    if (modo === "classic") {
      playersCsv = elencoAtual.map(p => gerarId7() + "," + p.name).join("\n");
    } else {
      const header = "player_id,name,nationality,age,position,overall,potential,club_id";
      const rows = elencoAtual.map((p, i) => (i + 1) + "," + p.name + "," + p.nationality + "," + p.age + "," + p.position + "," + p.overall + "," + p.potential + ",1");
      playersCsv = [header, ...rows].join("\n");
    }

    zip.file("players.csv", playersCsv);
    zip.folder("club_logos");

    const blob = await zip.generateAsync({ type: "blob" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.style.display = "none";
    a.href = url;
    a.download = nomePack + ".zip";
    document.body.appendChild(a);
    document.body.appendChild(a);a.click();setTimeout(()=>a.remove(),1000);
    setTimeout(() => {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 1000);
  } catch (erro) {
    alert("Erro ao gerar ZIP: " + erro.message);
  }
}

iniciarApp();
