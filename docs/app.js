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
    a.click();
    setTimeout(() => {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 1000);
  } catch (erro) {
    alert("Erro ao gerar ZIP: " + erro.message);
  }
}

iniciarApp();
