/* =====================================================================
   MARCA DA COLEÇÃO (edite aqui quando tiver nome e logo definitivos)
   - nome:   aparece no menu e na capa dos jogos
   - slogan: frase curta do menu
   - logo:   caminho de uma imagem (ex.: "assets/logo.png").
             Deixe null para usar o símbolo provisório abaixo.
   ===================================================================== */
window.MARCA = {
  nome: "Jogos Terapêuticos",
  slogan: "Psicoeducação lúdica para sessões online com crianças e pré-adolescentes",
  logo: null,
};

/* Símbolo provisório: estrela sorridente dentro de um balão de fala */
window.MARCA.simbolo = `<svg class="logo-marca" viewBox="0 0 64 64" role="img" aria-label="${window.MARCA.nome}" xmlns="http://www.w3.org/2000/svg">
  <path d="M10 6 H54 A8 8 0 0 1 62 14 V42 A8 8 0 0 1 54 50 H28 L16 60 V50 H10 A8 8 0 0 1 2 42 V14 A8 8 0 0 1 10 6 Z" fill="#ff7a59"/>
  <path d="M32 12 L36.4 21.6 L46.8 22.6 L39 29.6 L41.2 39.8 L32 34.6 L22.8 39.8 L25 29.6 L17.2 22.6 L27.6 21.6 Z" fill="#ffd166"/>
  <circle cx="28.5" cy="26.5" r="1.7" fill="#5a2a14"/><circle cx="35.5" cy="26.5" r="1.7" fill="#5a2a14"/>
  <path d="M28.5 30.5 Q32 33.5 35.5 30.5" stroke="#5a2a14" stroke-width="1.6" fill="none" stroke-linecap="round"/>
</svg>`;
window.MARCA.html = () => window.MARCA.logo
  ? `<img class="logo-marca" src="${window.MARCA.logo}" alt="${window.MARCA.nome}">`
  : window.MARCA.simbolo;
