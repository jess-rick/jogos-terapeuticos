/* =====================================================================
   PERSONAGENS EM ILUSTRAÇÃO PLANA (SVG próprio, sem emojis)
   Use em qualquer lugar onde antes havia um emoji de personagem:
   o tamanho acompanha o font-size do elemento (altura = 1em).
   ===================================================================== */
"use strict";
(function () {
  const olho = (x, y, r = 8) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#2a1f2d"/><circle cx="${x + r * .35}" cy="${y - r * .38}" r="${r * .38}" fill="#fff"/>`;
  const svg = (vb, corpo, nome) => `<svg class="personagem" viewBox="${vb}" role="img" aria-label="${nome}" xmlns="http://www.w3.org/2000/svg">${corpo}</svg>`;

  /* Luma, a lontra (Expedição Coragem) */
  const luma = svg("0 0 200 230", `
    <path d="M150 196 C196 196 196 140 178 126 C186 160 168 182 140 184 Z" fill="#7d5134"/>
    <ellipse cx="100" cy="158" rx="60" ry="64" fill="#9a673f"/>
    <ellipse cx="100" cy="168" rx="40" ry="47" fill="#f4dcbc"/>
    <ellipse cx="74" cy="216" rx="20" ry="10" fill="#7d5134"/><ellipse cx="126" cy="216" rx="20" ry="10" fill="#7d5134"/>
    <circle cx="56" cy="44" r="15" fill="#9a673f"/><circle cx="56" cy="44" r="7" fill="#6b4329"/>
    <circle cx="144" cy="44" r="15" fill="#9a673f"/><circle cx="144" cy="44" r="7" fill="#6b4329"/>
    <circle cx="100" cy="80" r="54" fill="#9a673f"/>
    <ellipse cx="100" cy="98" rx="40" ry="30" fill="#f4dcbc"/>
    <ellipse cx="100" cy="58" rx="22" ry="10" fill="#b07d52" opacity=".6"/>
    ${olho(80, 76)}${olho(120, 76)}
    <ellipse cx="100" cy="92" rx="10" ry="7" fill="#3b2621"/>
    <path d="M91 101 Q100 110 109 101" stroke="#3b2621" stroke-width="3.5" fill="none" stroke-linecap="round"/>
    <circle cx="68" cy="97" r="7" fill="#ff8f8f" opacity=".55"/><circle cx="132" cy="97" r="7" fill="#ff8f8f" opacity=".55"/>
    <path d="M70 92 L50 88 M70 98 L50 100 M130 92 L150 88 M130 98 L150 100" stroke="#6b4329" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M100 116 L106 130 L121 131 L109 140 L113 155 L100 147 L87 155 L91 140 L79 131 L94 130 Z" fill="#ffc83d" stroke="#f0a321" stroke-width="2" stroke-linejoin="round"/>
    <ellipse cx="80" cy="140" rx="15" ry="11" fill="#9a673f"/><ellipse cx="120" cy="140" rx="15" ry="11" fill="#9a673f"/>`, "Luma, a lontra");

  /* Gigi, a girafa (Missão Girafa) */
  const gigi = svg("0 0 200 250", `
    <path d="M76 250 L84 118 Q100 106 116 118 L124 250 Z" fill="#ffc64a"/>
    <ellipse cx="96" cy="160" rx="8" ry="11" fill="#e0943a"/><ellipse cx="108" cy="196" rx="9" ry="12" fill="#e0943a"/><ellipse cx="92" cy="226" rx="8" ry="10" fill="#e0943a"/>
    <path d="M100 214 C92 204 80 210 86 220 L100 234 L114 220 C120 210 108 204 100 214 Z" fill="#3aa364"/>
    <path d="M84 44 L78 16" stroke="#c98a2e" stroke-width="8" stroke-linecap="round"/><circle cx="77" cy="14" r="9" fill="#8a5a2b"/>
    <path d="M116 44 L122 16" stroke="#c98a2e" stroke-width="8" stroke-linecap="round"/><circle cx="123" cy="14" r="9" fill="#8a5a2b"/>
    <ellipse cx="50" cy="62" rx="22" ry="10" fill="#ffc64a" transform="rotate(-24 50 62)"/><ellipse cx="52" cy="62" rx="12" ry="5" fill="#f6a59d" transform="rotate(-24 52 62)"/>
    <ellipse cx="150" cy="62" rx="22" ry="10" fill="#ffc64a" transform="rotate(24 150 62)"/><ellipse cx="148" cy="62" rx="12" ry="5" fill="#f6a59d" transform="rotate(24 148 62)"/>
    <ellipse cx="100" cy="76" rx="48" ry="42" fill="#ffc64a"/>
    <ellipse cx="76" cy="50" rx="7" ry="5" fill="#e0943a"/><ellipse cx="126" cy="54" rx="6" ry="4" fill="#e0943a"/>
    <ellipse cx="100" cy="102" rx="36" ry="24" fill="#ffe3a8"/>
    ${olho(82, 72)}${olho(118, 72)}
    <path d="M72 64 L68 60 M76 62 L74 57 M128 64 L132 60 M124 62 L126 57" stroke="#2a1f2d" stroke-width="2.5" stroke-linecap="round"/>
    <ellipse cx="91" cy="99" rx="4" ry="3" fill="#c98a2e"/><ellipse cx="109" cy="99" rx="4" ry="3" fill="#c98a2e"/>
    <path d="M89 110 Q100 119 111 110" stroke="#7a4b2e" stroke-width="3.5" fill="none" stroke-linecap="round"/>
    <circle cx="66" cy="92" r="7" fill="#ff8f8f" opacity=".55"/><circle cx="134" cy="92" r="7" fill="#ff8f8f" opacity=".55"/>`, "Gigi, a girafa");

  /* Chacal (fala que machuca) – emburrado, mas não assustador */
  const chacal = svg("0 0 200 230", `
    <ellipse cx="100" cy="190" rx="48" ry="38" fill="#c08250"/><ellipse cx="100" cy="196" rx="28" ry="28" fill="#f1d3aa"/>
    <path d="M46 14 L86 64 L36 78 Z" fill="#a86b3c"/><path d="M52 32 L76 62 L46 70 Z" fill="#f1c39a"/>
    <path d="M154 14 L114 64 L164 78 Z" fill="#a86b3c"/><path d="M148 32 L124 62 L154 70 Z" fill="#f1c39a"/>
    <ellipse cx="100" cy="100" rx="60" ry="52" fill="#c08250"/>
    <path d="M44 112 L30 124 L52 122 Z M156 112 L170 124 L148 122 Z" fill="#c08250"/>
    <ellipse cx="100" cy="126" rx="32" ry="24" fill="#f1d3aa"/>
    ${olho(78, 96, 7.5)}${olho(122, 96, 7.5)}
    <path d="M64 80 L90 88 M136 80 L110 88" stroke="#5a3a22" stroke-width="6" stroke-linecap="round"/>
    <ellipse cx="100" cy="114" rx="11" ry="8" fill="#2a1f2d"/>
    <path d="M86 138 Q100 129 114 138" stroke="#5a3a22" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M100 168 L92 158 M100 168 L108 158" stroke="#a86b3c" stroke-width="3" stroke-linecap="round"/>`, "Chacal");

  /* Versão para adolescentes: traço mais geométrico, olhar adulto, sem bochechas rosadas */
  const girafaTeen = svg("0 0 200 240", `
    <path d="M78 136 L122 136 L132 240 L68 240 Z" fill="#e8b04b"/>
    <path d="M84 176 L98 170 L102 186 L88 192 Z M106 204 L120 198 L124 216 L110 220 Z M76 214 L90 210 L92 228 L78 230 Z" fill="#c9803a"/>
    <path d="M60 166 Q100 208 140 166" stroke="#2b2f45" stroke-width="10" fill="none" stroke-linecap="round"/>
    <rect x="48" y="146" width="24" height="34" rx="8" fill="#2b2f45"/><rect x="128" y="146" width="24" height="34" rx="8" fill="#2b2f45"/>
    <rect x="53" y="152" width="8" height="22" rx="4" fill="#3cc8b4"/><rect x="139" y="152" width="8" height="22" rx="4" fill="#3cc8b4"/>
    <path d="M84 42 L78 14 M116 42 L122 14" stroke="#b86b2e" stroke-width="7" stroke-linecap="round"/>
    <circle cx="78" cy="13" r="7" fill="#7a4520"/><circle cx="122" cy="13" r="7" fill="#7a4520"/>
    <path d="M64 64 L26 52 L58 84 Z M136 64 L174 52 L142 84 Z" fill="#e8b04b"/>
    <path d="M60 66 L38 59 L58 78 Z M140 66 L162 59 L142 78 Z" fill="#c9803a"/>
    <path d="M60 72 Q58 40 100 36 Q142 40 140 72 L132 118 Q126 148 100 150 Q74 148 68 118 Z" fill="#e8b04b"/>
    <path d="M92 50 L106 46 L110 60 L96 64 Z M122 66 L132 64 L132 76 L124 78 Z M70 64 L78 66 L76 78 L68 76 Z" fill="#c9803a"/>
    <ellipse cx="100" cy="124" rx="30" ry="24" fill="#f3d9a6"/>
    <ellipse cx="90" cy="120" rx="3.5" ry="2.5" fill="#8a5a32"/><ellipse cx="110" cy="120" rx="3.5" ry="2.5" fill="#8a5a32"/>
    <path d="M90 134 Q100 140 110 134" stroke="#8a5a32" stroke-width="3" fill="none" stroke-linecap="round"/>
    <ellipse cx="82" cy="92" rx="7" ry="5.5" fill="#2a1f2d"/><ellipse cx="118" cy="92" rx="7" ry="5.5" fill="#2a1f2d"/>
    <circle cx="84" cy="90" r="1.7" fill="#fff"/><circle cx="120" cy="90" r="1.7" fill="#fff"/>
    <path d="M72 88 Q82 82 92 87 M108 87 Q118 82 128 88" stroke="#8a5a32" stroke-width="3.5" fill="none" stroke-linecap="round"/>`, "Girafa");

  const chacalTeen = svg("0 0 200 240", `
    <path d="M30 240 Q34 168 100 160 Q166 168 170 240 Z" fill="#3a3f5c"/>
    <path d="M88 170 L86 204 M112 170 L114 204" stroke="#d9dbe6" stroke-width="3" stroke-linecap="round"/>
    <circle cx="86" cy="206" r="3" fill="#d9dbe6"/><circle cx="114" cy="206" r="3" fill="#d9dbe6"/>
    <path d="M42 152 Q30 66 100 48 Q170 66 158 152 Q100 182 42 152 Z" fill="#2e3350"/>
    <path d="M66 80 L58 18 L96 62 Z M134 80 L142 18 L104 62 Z" fill="#c98a4e"/>
    <path d="M70 70 L64 34 L88 62 Z M130 70 L136 34 L112 62 Z" fill="#7d5130"/>
    <path d="M62 82 Q100 56 138 82 L134 116 L112 152 Q100 160 88 152 L66 116 Z" fill="#c98a4e"/>
    <path d="M66 110 L54 124 L72 122 Z M134 110 L146 124 L128 122 Z" fill="#c98a4e"/>
    <path d="M80 120 Q100 110 120 120 L110 150 Q100 156 90 150 Z" fill="#f0d3a8"/>
    <ellipse cx="100" cy="140" rx="8" ry="5" fill="#2a1f2d"/>
    <path d="M94 152 Q100 149 106 152" stroke="#5a3a22" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    <ellipse cx="84" cy="104" rx="6.5" ry="4" fill="#2a1f2d"/><ellipse cx="116" cy="104" rx="6.5" ry="4" fill="#2a1f2d"/>
    <path d="M72 94 L92 100 M128 94 L108 100" stroke="#5a3a22" stroke-width="5" stroke-linecap="round"/>`, "Chacal");

  window.PERSONAGENS = { luma, gigi, chacal, girafaTeen, chacalTeen };
  const estilo = document.createElement("style");
  estilo.textContent = ".personagem{height:1em;width:auto;aspect-ratio:auto;display:inline-block;vertical-align:middle;overflow:visible}";
  document.head.appendChild(estilo);
})();
