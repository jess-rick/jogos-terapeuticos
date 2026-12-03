/* =====================================================================
   Troca os emojis da página por ícones Twemoji guardados em assets/emoji/,
   para que fiquem iguais em qualquer aparelho (Windows, Mac, celular).
   Ícones: Twemoji (CC-BY 4.0) · https://github.com/jdecked/twemoji
   Se um ícone não existir na pasta, o emoji original continua aparecendo.
   ===================================================================== */
"use strict";
(function () {
  const PASTA = document.currentScript.src.replace(/[^/]*$/, "") + "emoji/";
  const RE = /\p{RGI_Emoji}/gv;
  const TEM = /\p{RGI_Emoji}/v;
  const PULAR = "svg, script, style, textarea, title, option, [data-sem-emoji]";
  const arquivo = e => {
    const s = e.includes("‍") ? e : e.replace(/️/g, "");
    return [...s].map(c => c.codePointAt(0).toString(16)).join("-");
  };

  function trocarTexto(no) {
    const pai = no.parentElement;
    if (!pai || pai.closest(PULAR) || !no.nodeValue) return;
    const t = no.nodeValue;
    if (!TEM.test(t)) return;
    const frag = document.createDocumentFragment();
    let ult = 0;
    for (const m of t.matchAll(RE)) {
      if (m.index > ult) frag.appendChild(document.createTextNode(t.slice(ult, m.index)));
      const img = document.createElement("img");
      img.className = "emoji"; img.alt = m[0]; img.draggable = false;
      img.src = PASTA + arquivo(m[0]) + ".svg";
      img.onerror = () => { const s = document.createElement("span"); s.dataset.semEmoji = ""; s.textContent = img.alt; img.replaceWith(s); };
      frag.appendChild(img);
      ult = m.index + m[0].length;
    }
    if (ult < t.length) frag.appendChild(document.createTextNode(t.slice(ult)));
    no.replaceWith(frag);
  }
  function trocar(raiz) {
    if (raiz.nodeType === 3) return trocarTexto(raiz);
    if (raiz.nodeType !== 1 || raiz.closest?.(PULAR)) return;
    const w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT);
    const lista = [];
    while (w.nextNode()) lista.push(w.currentNode);
    lista.forEach(trocarTexto);
  }
  window.trocarEmojis = trocar;

  const estilo = document.createElement("style");
  estilo.textContent = "img.emoji{height:1em;width:1em;margin:0 .06em;vertical-align:-.12em;display:inline-block;object-fit:contain}";
  document.head.appendChild(estilo);

  new MutationObserver(ms => {
    for (const m of ms) {
      if (m.type === "characterData") trocarTexto(m.target);
      else m.addedNodes.forEach(trocar);
    }
  }).observe(document.documentElement, { childList: true, subtree: true, characterData: true });
  if (document.body) trocar(document.body);
  document.addEventListener("DOMContentLoaded", () => trocar(document.body));
})();
