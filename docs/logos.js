const BASE_LOGOS_URL = "https://githubusercontent.com";

const MAPA_ESCUDOS = {
  "Real Madrid": "Spain - LaLiga/Real Madrid.png",
  "Barcelona": "Spain - LaLiga/FC Barcelona.png",
  "Atlético Madrid": "Spain - LaLiga/Atlético de Madrid.png",
  "Valencia": "Spain - LaLiga/Valencia CF.png",
  "PSG": "France - Ligue 1/Paris Saint-Germain.png",
  "Monaco": "France - Ligue 1/AS Monaco.png",
  "Bayern München": "Germany - Bundesliga/Bayern Munich.png",
  "Dortmund": "Germany - Bundesliga/Borussia Dortmund.png",
  "Manchester City": "England - Premier League/Manchester City.png",
  "Chelsea": "England - Premier League/Chelsea FC.png",
  "Aston Villa": "England - Premier League/Aston Villa.png",
  "Inter": "Italy - Serie A/Inter Milan.png",
  "Flamengo": "Brazil - Série A/CR Flamengo.png",
  "Benfica": "Portugal - Liga Portugal/SL Benfica.png"
};

async function converterPngParaWebpBlob(url) {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = 128;
      canvas.height = 128;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, 128, 128);
      canvas.toBlob((blob) => resolve(blob), "image/webp", 0.9);
    };
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

async function baixarEscudosDoElenco(zipFolder, elenco) {
  const clubesUnicos = [...new Set(elenco.map(p => p.club).filter(Boolean))];
  let clubId = 1;
  for (const clube of clubesUnicos) {
    const caminhoRel = MAPA_ESCUDOS[clube];
    if (caminhoRel) {
      const url = `${BASE_LOGOS_URL}/${encodeURI(caminhoRel)}`;
      const webpBlob = await converterPngParaWebpBlob(url);
      if (webpBlob) {
        zipFolder.file(`${clubId}.webp`, webpBlob);
      }
    }
    clubId++;
  }
}
