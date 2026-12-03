/* =====================================================================
   MOTOR DAS SESSÕES DE PSICOEDUCAÇÃO EM FASES (50 minutos)
   ---------------------------------------------------------------------
   A psicóloga compartilha só esta aba na chamada online e conduz pelo
   teclado ou mouse. O paciente responde em voz alta e ela marca na tela.
   O conteúdo de cada jogo fica em window.JOGO, no próprio arquivo HTML:
     { id, nome, emoji, guia, slogan, descricao, cena (SVG da capa), confete,
       ilhas:[4 × {nome, emo}],
       partes:[{ nome, emo, sub, fases:[{nome,min,emo,numero?}], telas:[...] }] }
   Cada parte é uma sessão. O link "arquivo.html?parte=2" já abre na Parte 2.

   Tipos de tela (todas aceitam "fase" e "nota"):
     capa        { ilustra, titulo, sub }
     fala        { guia, titulo, texto }
     ilustra     { ilustra, titulo, texto }
     cartoes     { titulo, texto?, cartoes:[{emo,titulo,texto,cor}] }      → revelados um a um
     escolha     { titulo, situacao, neutra?, opcoes:[{texto,boa,retorno}] } → neutra: sem certo/errado
     termometro  { titulo, texto, legenda?:[3], retornos:{baixo,medio,alto} }
     nuvem       { titulo, pergunta }                                       → palavras ditas pelo paciente
     corpo       { titulo, texto, pontos:[{x,y,emo,nome,sintoma}] }         → mapa do corpo
     rodada      { titulo, botoes:[rotulo,rotulo], itens:[{texto,certo,explica}] }
     situacoes   { titulo, chave, itens:[{emo,texto}] }                     → nota de 0 a 10 para cada uma
     escada      { titulo, texto, de }                                      → situações em ordem (de = chave)
     ferramentas { titulo, texto, chave, max, itens:[{emo,nome,texto}] }    → o paciente escolhe
     montar      { titulo, emo, situacao, chacal, partes:[{rotulo,opcoes:[{texto,ok,dica?}]}] }
     livre       { titulo, texto, icone?, juntar?, campos:[{rotulo,exemplo}] } → a psicóloga digita o que o paciente diz
     mapa        { agora }                                                  → número da ilha (1 a 4)
     insignia    { emo, nome, texto }
     respiracao  { titulo, objeto, rodadas, etapas:[[texto,segundos,escala]] }
     final       { titulo, texto, ferramentas, missao }                     → chaves das telas de escolha
   ===================================================================== */
"use strict";
(function () {
const J = window.JOGO;
const $ = id => document.getElementById(id);
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const semTags = s => String(s || "").replace(/<[^>]+>/g, "");
const doisDig = n => String(n).padStart(2, "0");
const mmss = ms => { const s = Math.max(0, Math.floor(ms / 1000)); return `${doisDig(Math.floor(s / 60))}:${doisDig(s % 60)}`; };
const corNota = n => `hsl(${140 - n * 14},68%,${50 - n}%)`;
const CORES = ["#ff7a59", "#2bb3a3", "#7b8cff", "#ffb020", "#e85d9a", "#4caf50", "#00a3d9"];
const CHAVE_BD = "sessoes-psicoeducacao:" + J.id;
const PERS = window.PERSONAGENS || {};
const MARCA = window.MARCA || { nome: "Jogos Terapêuticos", html: () => "" };
/* Textos fixos do motor; cada jogo pode trocar em J.textos (ex.: versão para adolescentes) */
const TX = Object.assign({
  mapaInicio: "Nosso mapa", mapaProx: "Próxima parada!", respInicio: "Vamos respirar juntos?", respFim: "Muito bem! 👏",
  isso: "Isso mesmo!", quase: "Quase!", chacalDiria: "O Chacal diria:", montarVazio: "A Girafa vai montar a frase aqui…",
  montarFim: "Frase de Girafa completa! 🦒💚", dicaChacal: "Hmm… isso parece o Chacal falando. Tenta outra!",
  fase: "Fase", missao: "🎯 Missão da semana:", nuvemVazia: "As palavras vão aparecer aqui 💬",
}, J.textos || {});
const CHACAL = J.chacal || PERS.chacal || "🐺", GIRAFA = J.girafa || PERS.gigi || "🦒";
if (J.classe) document.body.classList.add(...J.classe.split(" "));

/* ---------- Estrutura da página ---------- */
const parteUrl = Math.min(J.partes.length, Math.max(1, parseInt(new URLSearchParams(location.search).get("parte"), 10) || 1)) - 1;
let P = J.partes[parteUrl];
document.body.insertAdjacentHTML("afterbegin", `
<div id="fundo"><i></i><i></i><i></i><i></i></div>
<div id="palco"></div>
<div id="inicio">
  <div class="cena">${J.cena}</div>
  <a class="capa-menu" href="index.html" title="Voltar ao menu dos jogos">${MARCA.html()}<span>${esc(MARCA.nome)}</span></a>
  <div class="capa-conteudo">
    <div class="capa-guia">${J.guia}</div>
    <h1 class="capa-titulo">${esc(J.nome)}</h1>
    <p class="capa-sub">${J.slogan}</p>
    <div class="capa-partes">${J.partes.map((p, i) => `<button class="capa-parte" data-p="${i}"><span class="emo">${p.emo}</span><b>${esc(p.nome)}</b><small>${p.sub}</small><span class="ir">▶ Começar</span></button>`).join("")}</div>
  </div>
  <button class="capa-preparar" id="btnPreparar">⚙️ Preparar sessão</button>
  <div id="preparo" class="oculto"><div class="card">
    <button class="fechar" id="btnFecharPreparo" title="Fechar">✕</button>
    <h1>${J.emoji} ${esc(J.nome)}</h1>
    <p>${J.descricao}</p>
    <label>Qual parte vai ser hoje?</label>
    <div class="abas">${J.partes.map((p, i) => `<button class="aba" data-p="${i}">${p.emo} ${esc(p.nome)}</button>`).join("")}</div>
    <label id="rotRoteiro"></label>
    <div class="roteiro" id="roteiro"></div>
    <label for="inPaciente">Nome do paciente (aparece no certificado e no resumo)</label>
    <input id="inPaciente" maxlength="40" placeholder="Opcional" autocomplete="off">
    <div class="atalhos">
      Durante a chamada, compartilhe <b>só esta aba</b>. O paciente responde em voz alta e você marca.<br>
      <kbd>→</kbd> ou <kbd>Espaço</kbd> avança · <kbd>←</kbd> volta · <kbd>1</kbd>–<kbd>9</kbd> marca a opção dita ·
      <kbd>0</kbd>–<kbd>9</kbd> nos termômetros (<kbd>T</kbd> = 10) · nas caixas de texto, digite e aperte <kbd>Enter</kbd> ·
      <kbd>F</kbd> tela cheia · <kbd>N</kbd> notas e cronômetro numa janela só sua · <kbd>H</kbd> esconde a barra · <kbd>Esc</kbd> volta para a capa
    </div>
    <div style="display:flex;gap:12px;justify-content:flex-end;margin-top:16px;flex-wrap:wrap">
      <button class="btn btn-sec" id="btnNotasInicio">📝 Abrir notas</button>
      <button class="btn" id="btnComecar">▶ Começar a sessão</button>
    </div>
    <label>Sessões salvas neste navegador</label>
    <div class="historico" id="historico"></div>
  </div></div>
</div>
<div id="controle" class="oculto">
  <button id="cVoltar" title="Voltar (←)">⬅</button>
  <div id="progresso"></div>
  <button id="cAvancar" title="Avançar (→)">➡</button>
  <span id="relogio"></span>
  <button id="cNotas" title="Notas e cronômetro (N)">📝</button>
  <button id="cTela" title="Tela cheia (F)">⛶</button>
  <button id="cSair" title="Voltar ao início (Esc)">✕</button>
</div>`);

/* ---------- Estado da sessão ---------- */
let tela = 0, passo = 0, paciente = "", respTimer = null;
let estado = {}, estrelas = new Set(), insignias = new Set();
let inicioSessao = 0, inicioFase = {}, idSessao = null;
const T = () => P.telas[tela];
const telaDaChave = ch => P.telas.findIndex(t => t.chave === ch);
const faseDe = t => P.fases[t.fase ?? 0];

function dado(i = tela) {
  if (estado[i] !== undefined) return estado[i];
  const t = P.telas[i];
  const novo = { nuvem: [], corpo: [], ferramentas: [], rodada: {}, situacoes: { notas: {}, extras: [] },
                 montar: { escolhas: [], erros: [] }, livre: [] }[t.tipo];
  if (novo !== undefined) estado[i] = novo;
  return novo;
}
function ganhar(chave) {
  if (estrelas.has(chave)) return;
  estrelas.add(chave);
  const e = document.querySelector(".hud .estrelas");
  if (e) { e.textContent = "⭐ " + estrelas.size; e.classList.remove("pula"); void e.offsetWidth; e.classList.add("pula"); }
}

/* ---------- Palco 16:9 sempre inteiro na tela ---------- */
function escalar() { const s = Math.min(innerWidth / 1600, innerHeight / 900); $("palco").style.transform = `translate(-50%,-50%) scale(${s})`; }
addEventListener("resize", escalar); escalar();

/* ---------- Início, fim e salvamento ---------- */
function selecionarParte(i) {
  P = J.partes[i];
  document.querySelectorAll(".aba").forEach(b => b.classList.toggle("sel", +b.dataset.p === i));
  document.querySelectorAll(".capa-parte").forEach(b => b.classList.toggle("sugerida", +b.dataset.p === i));
  $("rotRoteiro").textContent = `Roteiro da ${P.nome} (${P.fases.reduce((s, f) => s + f.min, 0)} minutos)`;
  $("roteiro").innerHTML = P.fases.map(f => `<div><b>${f.numero ? "Fase " + f.numero : "&nbsp;"}</b>${f.emo} ${esc(f.nome)} · ${f.min} min</div>`).join("");
  atualizarNotas();
}
document.querySelectorAll(".aba").forEach(b => b.onclick = () => selecionarParte(+b.dataset.p));
document.querySelectorAll(".capa-parte").forEach(b => b.onclick = () => { selecionarParte(+b.dataset.p); comecar(); });
$("btnPreparar").onclick = () => { $("preparo").classList.remove("oculto"); mostrarHistorico(); $("inPaciente").focus(); };
$("btnFecharPreparo").onclick = () => $("preparo").classList.add("oculto");
$("btnComecar").onclick = comecar;
$("inPaciente").addEventListener("keydown", e => { if (e.key === "Enter") comecar(); });
function comecar() {
  paciente = $("inPaciente").value.trim();
  estado = {}; estrelas = new Set(); insignias = new Set(); inicioFase = {};
  inicioSessao = Date.now(); idSessao = "s" + inicioSessao;
  P.telas.forEach(t => delete t.__feita);
  $("inicio").classList.add("oculto"); $("preparo").classList.add("oculto"); $("controle").classList.remove("oculto");
  tela = 0; passo = 0; render(); mostrarControle();
}
function sair() {
  pararRespiracao();
  if (Object.keys(estado).length) salvar();
  inicioSessao = 0;
  $("inicio").classList.remove("oculto"); $("controle").classList.add("oculto"); $("palco").innerHTML = "";
  mostrarHistorico(); atualizarNotas();
}
function lerBD() { try { const l = JSON.parse(localStorage.getItem(CHAVE_BD) || "[]"); return Array.isArray(l) ? l : []; } catch { return []; } }
function gravarBD(l) { try { localStorage.setItem(CHAVE_BD, JSON.stringify(l)); } catch { /* armazenamento cheio ou bloqueado */ } }
function salvar() {
  if (!idSessao) return;
  const l = lerBD().filter(s => s.id !== idSessao);
  l.unshift({ id: idSessao, data: new Date(inicioSessao).toISOString(), paciente, parte: P.nome, minutos: Math.round((Date.now() - inicioSessao) / 60000), resumo: resumo() });
  gravarBD(l.slice(0, 200));
}
function mostrarHistorico() {
  const l = lerBD();
  const h = $("historico");
  if (!l.length) { h.innerHTML = `<p style="margin:4px 0">Nenhuma sessão salva ainda. Ela é salva sozinha no final ou quando você sai.</p>`; return; }
  h.innerHTML = l.map(s => `<div class="item" data-id="${esc(s.id)}"><span><b>${esc(s.paciente || "Sem nome")}</b> · ${esc(s.parte || "")} · ${new Date(s.data).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" })} · ${s.minutos} min</span>
    <span><button class="btn-mini" data-a="copiar">📋 Copiar resumo</button> <button class="btn-mini" data-a="baixar">⬇ Baixar</button> <button class="btn-mini" data-a="apagar">🗑 Apagar</button></span></div>`).join("");
  h.querySelectorAll("button").forEach(b => b.onclick = () => {
    const id = b.closest(".item").dataset.id, s = lerBD().find(x => x.id === id);
    if (!s) return;
    if (b.dataset.a === "copiar") copiar(s.resumo, b);
    else if (b.dataset.a === "baixar") baixar(s);
    else if (b.dataset.a === "apagar") {
      if (b.dataset.confirma) { gravarBD(lerBD().filter(x => x.id !== id)); mostrarHistorico(); }
      else { b.dataset.confirma = "1"; b.textContent = "Clique de novo para apagar"; }
    }
  });
}
function copiar(texto, botao) {
  const ok = () => { if (botao) { const o = botao.innerHTML; botao.textContent = "✔ Copiado"; setTimeout(() => botao.innerHTML = o, 1500); } };
  const reserva = () => { const doc = botao ? botao.ownerDocument : document; const a = doc.createElement("textarea"); a.value = texto; doc.body.appendChild(a); a.select(); doc.execCommand("copy"); a.remove(); ok(); };
  if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(texto).then(ok, reserva); else reserva();
}
function baixar(s) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([s.resumo], { type: "text/plain;charset=utf-8" }));
  a.download = `${J.id}-${(s.paciente || "paciente").replace(/[^\p{L}\p{N}]+/gu, "-")}-${s.data.slice(0, 10)}.txt`;
  a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
mostrarHistorico();

/* ---------- Desenho de cada tela ---------- */
function hud(t) {
  if (t.tipo === "capa") return "";
  const f = faseDe(t);
  return `<div class="hud"><div class="fase"><small>${f.emo}</small>${f.numero ? `${TX.fase} ${f.numero} · ` : ""}${esc(f.nome)}</div><div class="estrelas">⭐ ${estrelas.size}</div></div>`;
}
const termoBotoes = (v, classe) => Array.from({ length: 11 }, (_, n) =>
  `<button data-n="${n}" class="${v !== undefined && n <= v ? "ativo" : ""}${v === n ? " marcado" : ""}" style="height:${classe === "mini" ? 70 + n * 15 : 90 + n * 30}px;background:${corNota(n)}">${n}</button>`).join("");

const R = {
  capa: t => `<div class="cena">${J.cena}</div><div class="capa-guia" style="font-size:190px">${J.guia}</div>
      <h1 class="capa-titulo" style="font-size:128px">${t.titulo}</h1><p class="capa-sub" style="font-size:38px">${t.sub || ""}</p>`,
  fala: t => `<div class="fala"><div class="guia">${t.guia || J.guia}</div><div class="balao"><h2 class="titulo">${t.titulo}</h2><p class="texto">${t.texto}</p></div></div>`,
  ilustra: t => `<div class="ilustra">${t.ilustra}</div><h2 class="titulo">${t.titulo}</h2><p class="texto">${t.texto}</p>`,
  cartoes: t => `<h2 class="titulo">${t.titulo}</h2>${t.texto ? `<p class="texto">${t.texto}</p>` : ""}<div class="cartoes">${t.cartoes.map((c, k) =>
    `<div class="cartao${k < passo ? " aberto" : ""}" style="--cor:${c.cor || "var(--primaria)"}"><div class="emo">${c.emo}</div><h3>${c.titulo}</h3><p>${k < passo ? c.texto : "?"}</p></div>`).join("")}</div>`,
  escolha: t => {
    const m = estado[tela];
    const classe = o => t.neutra ? " neutra" : o.boa ? " boa" : " pense";
    return `<h2 class="titulo">${t.titulo}</h2><p class="situacao">${t.situacao}</p><div class="opcoes">${t.opcoes.map((o, k) =>
      `<button class="opcao${m === k ? classe(o) : ""}" data-k="${k}"><span class="letra">${k + 1}</span>${o.texto}</button>`).join("")}</div>
      <div class="retorno">${m !== undefined ? (t.opcoes[m].retorno || t.retorno || "") : ""}</div>`;
  },
  termometro: t => {
    const v = estado[tela], lg = t.legenda || ["😌 Nada", "😐 Médio", "😣 Muito"];
    return `<h2 class="titulo">${t.titulo}</h2><p class="texto" style="font-size:38px">${t.texto}</p><div class="termo">${termoBotoes(v)}</div>
      <div class="termo-legenda"><span>${lg[0]}</span><span>${lg[1]}</span><span>${lg[2]}</span></div>
      <div class="retorno">${v === undefined ? "" : v <= 3 ? t.retornos.baixo : v <= 6 ? t.retornos.medio : t.retornos.alto}</div>`;
  },
  nuvem: t => {
    const l = dado();
    return `<h2 class="titulo">${t.titulo}</h2><p class="texto" style="font-size:38px">${t.pergunta}</p>
      <div class="nuvem">${l.length ? l.map((p, k) => `<span data-k="${k}" title="Clique para apagar" style="--cor:${CORES[k % CORES.length]};--tam:${[40, 48, 36, 44][k % 4]}px">${esc(p)}</span>`).join("")
        : `<div class="vazia">${TX.nuvemVazia}</div>`}</div>
      <div class="digitar"><input id="inTexto" maxlength="40" placeholder="Digite o que for dito e aperte Enter" autocomplete="off"><button id="btnAdd">+</button></div>`;
  },
  corpo: t => {
    const on = dado();
    const ossos = `<circle cx="200" cy="85" r="R"/><line x1="200" y1="130" x2="200" y2="180"/><rect x="128" y="160" width="144" height="230" rx="60"/>
      <polyline points="150,190 95,300 75,400"/><polyline points="250,190 305,300 325,400"/><line x1="172" y1="370" x2="160" y2="585"/><line x1="228" y1="370" x2="240" y2="585"/>`;
    const camada = (cor, larg, r) => `<g fill="${cor}" stroke="${cor}" stroke-width="${larg}" stroke-linecap="round" stroke-linejoin="round">${ossos.replace("R", r)}</g>`;
    return `<h2 class="titulo" style="font-size:58px;margin-bottom:6px">${t.titulo}</h2><p class="texto" style="font-size:30px">${t.texto}</p>
      <div class="corpo-area"><svg class="corpo-svg" viewBox="0 0 400 620">${camada("rgba(36,48,94,.14)", 62, 64)}${camada("#fff", 50, 58)}
      ${t.pontos.map((p, k) => `<g class="ponto${on.includes(k) ? " on" : ""}" data-k="${k}"><circle class="aro" cx="${p.x}" cy="${p.y}" r="24"/><text x="${p.x}" y="${p.y}">${k + 1}</text></g>`).join("")}</svg>
      <div class="sintomas">${t.pontos.map((p, k) => `<div class="sintoma${on.includes(k) ? " on" : ""}"><span class="emo">${p.emo}</span><div><b>${p.nome}</b><span>${on.includes(k) ? p.sintoma : "…"}</span></div><span class="n">${k + 1}</span></div>`).join("")}</div></div>`;
  },
  rodada: t => {
    const it = t.itens[passo], r = dado()[passo];
    const resp = r === undefined ? "" : (r === it.certo ? `<div class="explica ok">${TX.isso} ${it.explica}</div>` : `<div class="explica nao">${TX.quase} ${it.explica}</div>`);
    return `<h2 class="titulo">${t.titulo}</h2><div class="rodada-card"><div class="conta">${passo + 1} de ${t.itens.length}</div><div class="frase">${it.texto}</div></div>
      <div class="rodada-botoes">${t.botoes.map((b, k) => `<button data-k="${k}" class="${r === undefined ? "" : k === it.certo ? "certo" : k === r ? "errado" : ""}">${b}<span class="tecla">tecla ${k + 1}</span></button>`).join("")}</div>${resp || `<div class="explica"></div>`}`;
  },
  situacoes: t => {
    const d = dado(), itens = t.itens.concat(d.extras), it = itens[passo], v = d.notas[passo];
    return `<h2 class="titulo">${t.titulo}</h2><div class="sit-card"><div class="emo">${it.emo}</div><div><div class="conta">Situação ${passo + 1} de ${itens.length}</div><div class="frase">${esc(semTags(it.texto))}</div></div></div>
      <div class="mini-termo">${termoBotoes(v, "mini")}</div>
      <div class="termo-legenda" style="width:1000px;font-size:26px"><span>😌 Nada</span><span>😐 Médio</span><span>😣 Muito</span></div>
      <div class="digitar"><input id="inTexto" maxlength="60" placeholder="+ Situação da vida dele(a): digite e aperte Enter" autocomplete="off"><button id="btnAdd">+</button></div>`;
  },
  escada: t => {
    const i = telaDaChave(t.de), s = P.telas[i], d = estado[i] || { notas: {}, extras: [] };
    const lista = s.itens.concat(d.extras).map((it, k) => ({ ...it, n: d.notas[k] })).filter(x => x.n !== undefined).sort((a, b) => a.n - b.n);
    const pequeno = lista.length > 9 ? "font-size:20px;padding:1px 14px;--qd:34px;--emo:24px" : lista.length > 6 ? "font-size:24px;padding:3px 18px;--qd:44px;--emo:30px" : "";
    return `<h2 class="titulo">${t.titulo}</h2><p class="texto" style="font-size:32px">${t.texto}</p>
      <div class="escada" style="gap:${lista.length > 9 ? 5 : 8}px">${lista.length ? lista.map((x, k) => `<div class="degrau" style="animation-delay:${k * .12}s;margin-left:${k * (lista.length > 9 ? 26 : 34)}px;${pequeno}"><span class="nota" style="background:${corNota(x.n)}">${x.n}</span><span class="emo">${x.emo}</span>${esc(semTags(x.texto))}</div>`).join("")
        : `<p class="sub">Nenhuma situação recebeu nota ainda. Volte e marque as notas.</p>`}</div>`;
  },
  ferramentas: t => {
    const on = dado();
    return `<h2 class="titulo">${t.titulo}</h2>${t.texto ? `<p class="texto" style="font-size:34px">${t.texto}</p>` : ""}
      <div class="ferramentas${t.itens.length <= 6 ? " tres" : ""}">${t.itens.map((f, k) =>
        `<button class="ferramenta${on.includes(k) ? " on" : ""}" data-k="${k}"><span class="n">${k + 1}</span><span class="emo">${f.emo}</span><b>${f.nome}</b><span>${f.texto || ""}</span></button>`).join("")}</div>`;
  },
  montar: t => {
    const d = dado(), atual = parteAtual(t);
    return `<h2 class="titulo" style="font-size:46px;margin-bottom:4px">${t.titulo}</h2><p class="situacao" style="font-size:32px;margin-bottom:10px">${t.emo} ${t.situacao}</p>
      <div class="chacal"><span class="emo">${CHACAL}</span>${TX.chacalDiria} “${t.chacal}”</div>
      <div class="montar">${t.partes.map((p, i) => `<div class="parte${d.escolhas[i] !== undefined ? " feita" : i === atual ? " atual" : ""}"><h4>${p.rotulo}</h4>${p.opcoes.map((o, k) =>
        `<button data-p="${i}" data-k="${k}" class="${d.escolhas[i] === k ? "certo" : (d.erros[i] || []).includes(k) ? "errado" : ""}">${i === atual ? `<b>${k + 1}.</b> ` : ""}${o.texto}</button>`).join("")}</div>`).join("")}</div>
      <div class="frase-girafa"><span class="emo">${GIRAFA}</span><span>${d.escolhas.some(x => x !== undefined) ? t.partes.map((p, i) => d.escolhas[i] !== undefined ? p.opcoes[d.escolhas[i]].texto : "…").join(" ") : TX.montarVazio}</span></div>
      <div class="dica" id="dica">${atual === -1 ? TX.montarFim : ""}</div>`;
  },
  livre: t => {
    const d = dado();
    return `<h2 class="titulo">${t.titulo}</h2><p class="texto" style="font-size:34px">${t.texto}</p>
      <div class="livre">${t.campos.map((c, k) => `<label>${c.rotulo}<input data-k="${k}" maxlength="90" placeholder="${esc(c.exemplo)}" value="${esc(d[k] || "")}" autocomplete="off"></label>`).join("")}</div>
      <div class="frase-girafa"><span class="emo">${t.icone || J.guia}</span><span id="fraseLivre">${fraseLivre(t)}</span></div>`;
  },
  mapa: t => {
    const ilhas = J.ilhas, pos = [[190, 360], [540, 170], [880, 370], [1220, 160]];
    const f = ilhas[t.agora - 1];
    return `<h2 class="titulo">${t.agora === 1 ? TX.mapaInicio : TX.mapaProx}</h2><p class="texto" style="font-size:38px">${f.emo} <b>${esc(f.nome)}</b></p>
      <div class="mapa"><svg viewBox="0 0 1400 560"><path class="trilha" d="M190 360 C 330 360, 380 170, 540 170 S 760 370, 880 370 S 1100 160, 1220 160"/></svg>
      ${ilhas.map((il, k) => `<div class="ilha${k + 1 < t.agora ? " feita" : k + 1 === t.agora ? " agora" : ""}" style="left:${pos[k][0]}px;top:${pos[k][1]}px"><div class="bola">${il.emo}</div><b>${k + 1}. ${esc(il.nome)}</b></div>`).join("")}</div>`;
  },
  insignia: t => { insignias.add(tela); return `<div class="insignia">${t.emo}</div><h2 class="titulo" style="margin-top:50px">${t.nome}</h2><p class="texto">${t.texto}</p>`; },
  respiracao: t => `<h2 class="titulo">${t.titulo}</h2><div class="resp-rodada" id="rRodada">Pressione ➡ para começar</div>
      <div class="resp-area"><div class="resp-bola" id="rBola">${t.objeto}</div></div><div class="resp-txt" id="rTxt">${TX.respInicio}</div><div class="resp-conta" id="rConta"></div>`,
  final: t => {
    const ferr = escolhidas(t.ferramentas), missao = escolhidas(t.missao)[0];
    const ins = P.telas.filter((x, i) => x.tipo === "insignia" && insignias.has(i)).map(x => x.emo);
    return `<div class="certificado"><h2 class="titulo">${t.titulo}</h2>${paciente ? `<div class="nome">${esc(paciente)}</div>` : ""}
      <p class="texto" style="font-size:36px">${paciente ? "" : "Você "}${t.texto}</p>
      <div class="linha-ins">${ins.join(" ")} <span style="font-size:44px;align-self:center">⭐ ${estrelas.size}</span></div>
      ${ferr.length ? `<div class="etiquetas">${ferr.map(f => `<span>${f.emo} ${f.nome}</span>`).join("")}</div>` : ""}
      ${missao ? `<div class="missao-final">${TX.missao} ${missao.emo} ${missao.nome}</div>` : ""}</div>`;
  },
};
function escolhidas(chave) { const i = telaDaChave(chave); if (i < 0) return []; return (estado[i] || []).map(k => P.telas[i].itens[k]); }
function parteAtual(t) { const d = dado(); const i = t.partes.findIndex((_, k) => d.escolhas[k] === undefined); return i; }
function fraseLivre(t) { const d = dado(); const p = t.campos.map((_, k) => (d[k] || "").trim()).filter(Boolean); return p.length ? esc(p.join(t.juntar || " ")) : "A frase vai aparecer aqui…"; }

function render() {
  pararRespiracao();
  const t = T(), f = t.fase ?? 0;
  if (inicioSessao && inicioFase[f] === undefined) inicioFase[f] = Date.now();
  $("palco").innerHTML = hud(t) + `<div class="slide">${R[t.tipo](t)}</div>`;
  ligar(t);
  if (t.tipo === "insignia" || (t.tipo === "final")) confete();
  if (t.tipo === "final") salvar();
  $("progresso").innerHTML = P.telas.map((_, k) => `<i class="${k < tela ? "feito" : k === tela ? "agora" : ""}"></i>`).join("");
  atualizarNotas();
}

/* ---------- Cliques e digitação dentro das telas ---------- */
function ligar(t) {
  const p = $("palco");
  p.querySelectorAll(".opcao").forEach(b => b.onclick = () => marcar(+b.dataset.k));
  p.querySelectorAll(".termo button, .mini-termo button").forEach(b => b.onclick = () => marcar(+b.dataset.n));
  p.querySelectorAll(".ponto, .ferramenta, .rodada-botoes button").forEach(b => b.addEventListener("click", () => marcar(+b.dataset.k)));
  p.querySelectorAll(".parte button").forEach(b => b.onclick = () => escolherParte(+b.dataset.p, +b.dataset.k));
  p.querySelectorAll(".nuvem span[data-k]").forEach(s => s.onclick = () => { dado().splice(+s.dataset.k, 1); render(); });
  const inp = $("inTexto");
  if (inp) { $("btnAdd").onclick = () => adicionarTexto(inp.value); if (t.tipo === "nuvem") inp.focus(); }
  p.querySelectorAll(".livre input").forEach(i => {
    i.oninput = () => { dado()[+i.dataset.k] = i.value; $("fraseLivre").innerHTML = fraseLivre(t); if (i.value.trim()) ganhar(tela + ":" + i.dataset.k); atualizarNotas(); };
  });
  const primeiro = p.querySelector(".livre input"); if (primeiro) primeiro.focus();
}
function adicionarTexto(v) {
  const t = T(), txt = String(v || "").trim();
  if (!txt) return;
  if (t.tipo === "nuvem") { const l = dado(); l.push(txt); ganhar(tela + ":" + l.length); render(); }
  else if (t.tipo === "situacoes") { const d = dado(); d.extras.push({ emo: "⭐", texto: txt }); passo = t.itens.length + d.extras.length - 1; render(); }
}
function marcar(k) {
  const t = T();
  if (t.tipo === "escolha" && k < t.opcoes.length) { estado[tela] = k; ganhar(tela); }
  else if (t.tipo === "termometro" && k >= 0 && k <= 10) { estado[tela] = k; ganhar(tela); }
  else if (t.tipo === "situacoes" && k >= 0 && k <= 10) { dado().notas[passo] = k; ganhar(tela + ":" + passo); }
  else if (t.tipo === "rodada" && k < t.botoes.length) { dado()[passo] = k; ganhar(tela + ":" + passo); }
  else if ((t.tipo === "corpo" && k < t.pontos.length) || (t.tipo === "ferramentas" && k < t.itens.length)) {
    const l = dado(), i = l.indexOf(k);
    if (i >= 0) l.splice(i, 1);
    else { if (t.tipo === "ferramentas" && l.length >= (t.max || 3)) l.shift(); l.push(k); ganhar(tela + ":" + k); }
  }
  else if (t.tipo === "montar") { const a = parteAtual(t); if (a >= 0) escolherParte(a, k); return; }
  else return;
  render();
}
function escolherParte(p, k) {
  const t = T(), d = dado(), o = t.partes[p] && t.partes[p].opcoes[k];
  if (!o || d.escolhas[p] !== undefined) return;
  if (o.ok) { d.escolhas[p] = k; ganhar(tela + ":" + p); render(); if (parteAtual(t) === -1) confete(); }
  else {
    (d.erros[p] = d.erros[p] || []).includes(k) || d.erros[p].push(k);
    render(); $("dica").innerHTML = CHACAL + " " + esc(o.dica || TX.dicaChacal);
  }
}

function confete() {
  const p = $("palco"), itens = J.confete || ["⭐", "🎉", "✨", "💛"];
  for (let i = 0; i < 26; i++) {
    const c = document.createElement("span"); c.className = "confete"; c.textContent = itens[i % itens.length];
    c.style.left = Math.random() * 1560 + "px"; c.style.animationDuration = (2.2 + Math.random() * 2) + "s"; c.style.animationDelay = Math.random() * .6 + "s";
    p.appendChild(c); setTimeout(() => c.remove(), 5000);
  }
}

/* ---------- Navegação ---------- */
function ultimoPasso(t, i) {
  if (t.tipo === "cartoes") return t.cartoes.length;
  if (t.tipo === "rodada") return t.itens.length - 1;
  if (t.tipo === "situacoes") return t.itens.length + ((estado[i] || {}).extras || []).length - 1;
  return 0;
}
function avancar() {
  const t = T();
  if (["cartoes", "rodada", "situacoes"].includes(t.tipo) && passo < ultimoPasso(t, tela)) { passo++; render(); return; }
  if (t.tipo === "respiracao" && !respTimer && !t.__feita) { iniciarRespiracao(t); return; }
  if (tela < P.telas.length - 1) { tela++; passo = 0; delete T().__feita; render(); }
}
function voltar() {
  const t = T();
  if (["cartoes", "rodada", "situacoes"].includes(t.tipo) && passo > 0) { passo--; render(); return; }
  if (tela > 0) { tela--; passo = ultimoPasso(T(), tela); delete T().__feita; render(); }
}

/* ---------- Respiração guiada ---------- */
function iniciarRespiracao(t) {
  let r = 0, e = 0, seg = 0;
  const bola = $("rBola");
  const proxima = () => {
    if (e >= t.etapas.length) { e = 0; r++; }
    if (r >= t.rodadas) {
      respTimer = null; t.__feita = true; ganhar(tela);
      $("rTxt").textContent = TX.respFim; $("rConta").textContent = ""; $("rRodada").textContent = "Pressione ➡ para continuar";
      bola.style.transitionDuration = "1s"; bola.style.transform = "scale(1)"; return;
    }
    const [txt, dur, escala] = t.etapas[e++];
    $("rRodada").textContent = `Rodada ${r + 1} de ${t.rodadas}`; $("rTxt").textContent = txt;
    bola.style.transitionDuration = dur + "s"; bola.style.transform = `scale(${escala})`;
    seg = dur; $("rConta").textContent = seg;
    const tic = () => { seg--; if (seg > 0) { $("rConta").textContent = seg; respTimer = setTimeout(tic, 1000); } else proxima(); };
    respTimer = setTimeout(tic, 1000);
  };
  proxima();
}
function pararRespiracao() { if (respTimer) { clearTimeout(respTimer); respTimer = null; } }

/* ---------- Teclado ---------- */
addEventListener("keydown", e => {
  if (!$("inicio").classList.contains("oculto")) { if (e.key === "Escape") $("preparo").classList.add("oculto"); return; }
  const k = e.key;
  if (e.target.tagName === "INPUT") { teclaNoCampo(e); return; }
  if (k === "ArrowRight" || k === " " || k === "PageDown" || k === "Enter") { e.preventDefault(); avancar(); }
  else if (k === "ArrowLeft" || k === "PageUp" || k === "Backspace") { e.preventDefault(); voltar(); }
  else if (k === "f" || k === "F") telaCheia();
  else if (k === "n" || k === "N") abrirNotas();
  else if (k === "h" || k === "H") { barraFixaOculta = !barraFixaOculta; mostrarControle(); }
  else if (k === "Escape" && !document.fullscreenElement) sair();
  else if (/^[0-9]$/.test(k)) {
    const tp = T().tipo;
    if (tp === "termometro" || tp === "situacoes") marcar(+k);
    else if (+k >= 1) marcar(+k - 1);
  }
  else if ((k === "t" || k === "T") && ["termometro", "situacoes"].includes(T().tipo)) marcar(10);
  mostrarControle();
});
function teclaNoCampo(e) {
  const i = e.target, vazio = !i.value.trim();
  if (e.key === "Escape") { i.blur(); return; }
  if (e.key === "Enter") {
    e.preventDefault();
    if (i.id === "inTexto") { if (vazio) { i.blur(); avancar(); } else adicionarTexto(i.value); }
    else { const prox = $("palco").querySelector(`.livre input[data-k="${+i.dataset.k + 1}"]`); if (prox) prox.focus(); else i.blur(); }
  }
  else if (vazio && e.key === "ArrowRight") { e.preventDefault(); i.blur(); avancar(); }
  else if (vazio && e.key === "ArrowLeft") { e.preventDefault(); i.blur(); voltar(); }
}
$("cAvancar").onclick = avancar; $("cVoltar").onclick = voltar; $("cSair").onclick = sair;
$("cTela").onclick = telaCheia; $("cNotas").onclick = abrirNotas; $("btnNotasInicio").onclick = abrirNotas;
// Botões não ficam com o foco, para Espaço/Enter sempre avançarem
addEventListener("click", e => { const b = e.target.closest("#palco button, #controle button"); if (b) b.blur(); });
function telaCheia() { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(() => {}); }

let barraFixaOculta = false, timerBarra = null;
function mostrarControle() {
  const c = $("controle"); clearTimeout(timerBarra);
  if (barraFixaOculta) { c.classList.add("sumido"); return; }
  c.classList.remove("sumido"); timerBarra = setTimeout(() => c.classList.add("sumido"), 2500);
}
addEventListener("mousemove", mostrarControle);

/* ---------- Resumo da sessão (para o prontuário) ---------- */
function resumo() {
  const linhas = [`${J.nome} · ${P.nome}`, `Paciente: ${paciente || "(sem nome)"}`,
    `Data: ${new Date(inicioSessao || Date.now()).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" })}`,
    `Duração: ${inicioSessao ? Math.round((Date.now() - inicioSessao) / 60000) : 0} min · Estrelas: ${estrelas.size}`];
  let faseAnt = -1;
  P.telas.forEach((t, i) => {
    const d = estado[i];
    if (d === undefined || (Array.isArray(d) && !d.length)) return;
    let txt = "";
    const tit = semTags(t.titulo);
    if (t.tipo === "nuvem") txt = `${tit}: ${d.join(", ")}`;
    else if (t.tipo === "escolha") txt = `${tit}: ${semTags(t.opcoes[d].texto)}`;
    else if (t.tipo === "termometro") txt = `${tit}: ${d} de 10`;
    else if (t.tipo === "corpo") txt = `${tit}: ${d.map(k => t.pontos[k].nome).join(", ")}`;
    else if (t.tipo === "ferramentas") txt = `${tit}: ${d.map(k => t.itens[k].nome).join(", ")}`;
    else if (t.tipo === "rodada") {
      const r = Object.entries(d); if (!r.length) return;
      const ac = r.filter(([k, v]) => t.itens[k].certo === v).length;
      const er = r.filter(([k, v]) => t.itens[k].certo !== v).map(([k]) => { const x = semTags(t.itens[k].texto); return x.startsWith("“") ? x : `“${x}”`; });
      txt = `${tit}: ${ac} de ${r.length} respondidas como esperado${er.length ? ". Diferentes: " + er.join("; ") : ""}`;
    }
    else if (t.tipo === "situacoes") {
      const it = t.itens.concat(d.extras).map((x, k) => ({ x: semTags(x.texto) + (k >= t.itens.length ? " (trazida pelo paciente)" : ""), n: d.notas[k] })).filter(x => x.n !== undefined).sort((a, b) => b.n - a.n);
      if (!it.length) return;
      txt = `${tit} (do maior para o menor):\n` + it.map(x => `   ${x.n}/10 · ${x.x}`).join("\n");
    }
    else if (t.tipo === "montar") {
      if (!d.escolhas.some(x => x !== undefined)) return;
      const tent = d.erros.reduce((s, l) => s + (l ? l.length : 0), 0);
      txt = `${semTags(t.situacao)} → ${t.partes.map((p, k) => d.escolhas[k] !== undefined ? p.opcoes[d.escolhas[k]].texto : "…").join(" ")}${tent ? ` (${tent} tentativa(s) com fala de chacal antes)` : ""}`;
    }
    else if (t.tipo === "livre") { const f = t.campos.map((c, k) => d[k] ? `${semTags(c.rotulo)}: ${d[k]}` : "").filter(Boolean); if (!f.length) return; txt = `${tit}:\n   ` + f.join("\n   "); }
    else return;
    if (t.fase !== faseAnt) { faseAnt = t.fase; const f = faseDe(t); linhas.push("", `== ${f.numero ? "Fase " + f.numero + " · " : ""}${f.nome} ==`); }
    linhas.push("• " + txt);
  });
  return linhas.join("\n");
}

/* ---------- Janela de notas e cronômetro (só a psicóloga vê) ---------- */
let janelaNotas = null;
function abrirNotas() {
  if (janelaNotas && !janelaNotas.closed) { janelaNotas.focus(); atualizarNotas(); return; }
  janelaNotas = window.open("", "notas-" + J.id, "width=580,height=780");
  if (!janelaNotas) { alert("O navegador bloqueou a janela de notas. Permita pop-ups para este arquivo."); return; }
  const d = janelaNotas.document;
  d.open();
  d.write(`<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8"><title>📝 Notas · ${esc(J.nome)}</title>
    <style>body{font-family:system-ui,"Segoe UI",sans-serif;margin:0;padding:16px;background:#f6f3ee;color:#1b2340}
    h1{font-size:18px;margin:0 0 4px}.meta{color:#556;font-size:14px;margin-bottom:10px}
    .caixa{background:#fff;border-radius:12px;padding:12px 16px;box-shadow:0 2px 10px rgba(0,0,0,.06);margin-bottom:10px}
    .caixa h2{font-size:12px;text-transform:uppercase;letter-spacing:1px;color:#7a86a8;margin:0 0 6px}
    #nota{font-size:19px;line-height:1.45;white-space:pre-line}#prox{font-size:15px;color:#445}
    .relogios{display:flex;gap:10px}.relogios .caixa{flex:1;text-align:center}.grande{font-size:30px;font-weight:800}
    .atraso{color:#d2452f}.ok{color:#1d9a5b}
    #res{font-size:13px;white-space:pre-wrap;max-height:220px;overflow:auto;margin:0;font-family:inherit}
    .acoes{display:flex;gap:8px;flex-wrap:wrap}button{font-size:16px;padding:10px 16px;border-radius:10px;border:1px solid #d6cfc2;background:#fff;cursor:pointer;font-weight:700}
    button.pri{background:#2bb3a3;color:#fff;border-color:#2bb3a3}</style></head>
    <body><h1 id="tit"></h1><div class="meta" id="meta"></div>
    <div class="relogios"><div class="caixa"><h2>Sessão</h2><div class="grande" id="rSessao">--:--</div><div class="meta" id="rSessaoMeta"></div></div>
    <div class="caixa"><h2 id="rFaseNome">Fase</h2><div class="grande" id="rFase">--:--</div><div class="meta" id="rFaseMeta"></div></div></div>
    <div class="caixa"><h2>Nota desta tela</h2><div id="nota"></div></div>
    <div class="caixa"><h2>Próxima tela</h2><div id="prox"></div></div>
    <div class="acoes" style="margin-bottom:10px"><button id="bV">⬅ Voltar</button><button class="pri" id="bA">Avançar ➡</button></div>
    <div class="caixa"><h2>Resumo até agora <button id="bC" style="float:right;font-size:12px;padding:4px 8px">📋 Copiar</button></h2><pre id="res"></pre></div>
    <p class="meta">Compartilhe na chamada só a aba do jogo. Esta janela fica só com você.</p></body></html>`);
  d.close();
  d.getElementById("bA").onclick = () => avancar();
  d.getElementById("bV").onclick = () => voltar();
  d.getElementById("bC").onclick = e => copiar(resumo(), e.target);
  d.addEventListener("keydown", e => { if (e.key === "ArrowRight") avancar(); if (e.key === "ArrowLeft") voltar(); });
  atualizarNotas();
}
const NOME_TIPO = { capa: "capa", fala: "fala do guia", ilustra: "explicação", cartoes: "cartões", escolha: "escolha", termometro: "termômetro", nuvem: "nuvem de palavras",
  corpo: "mapa do corpo", rodada: "rodada", situacoes: "situações da vida real", escada: "escada", ferramentas: "escolha de cartões", montar: "montar a frase",
  livre: "frase do paciente", mapa: "mapa", insignia: "insígnia", respiracao: "respiração", final: "certificado" };
const descricao = t => t ? `${semTags(t.titulo || t.nome || (t.tipo === "mapa" ? "Mapa das ilhas" : ""))} (${NOME_TIPO[t.tipo] || t.tipo})` : "Fim da sessão";
function atualizarNotas() {
  if (!janelaNotas || janelaNotas.closed) return;
  const d = janelaNotas.document, ativo = $("inicio").classList.contains("oculto"), t = T();
  d.getElementById("tit").textContent = `${J.emoji} ${J.nome} · ${P.nome}`;
  d.getElementById("meta").textContent = ativo ? `Tela ${tela + 1} de ${P.telas.length}${paciente ? " · Paciente: " + paciente : ""}` : "A sessão ainda não começou";
  let nota = t.nota || "Sem nota para esta tela.";
  if (t.tipo === "cartoes") nota += `\n\nCartões revelados: ${passo} de ${t.cartoes.length}.`;
  if (t.tipo === "escolha" && !t.neutra) nota += "\n\nOpção esperada: " + t.opcoes.map((o, k) => o.boa ? k + 1 : "").filter(Boolean).join(", ");
  if (t.tipo === "rodada") nota += `\n\nResposta esperada: ${semTags(t.botoes[t.itens[passo].certo])}`;
  d.getElementById("nota").textContent = nota;
  d.getElementById("prox").textContent = descricao(P.telas[tela + 1]);
  d.getElementById("res").textContent = ativo ? resumo() : "";
  atualizarRelogio();
}
function atualizarRelogio() {
  const total = P.fases.reduce((s, f) => s + f.min, 0);
  if (!inicioSessao || !$("inicio").classList.contains("oculto")) { $("relogio").textContent = ""; }
  else $("relogio").textContent = "⏱ " + mmss(Date.now() - inicioSessao);
  if (!janelaNotas || janelaNotas.closed) return;
  const d = janelaNotas.document;
  if (!inicioSessao) { d.getElementById("rSessao").textContent = "--:--"; d.getElementById("rFase").textContent = "--:--"; return; }
  const ms = Date.now() - inicioSessao, f = T().fase ?? 0, fase = P.fases[f], msF = Date.now() - (inicioFase[f] || Date.now());
  d.getElementById("rSessao").textContent = mmss(ms);
  d.getElementById("rSessaoMeta").textContent = `de ${total}:00`;
  d.getElementById("rSessao").className = "grande " + (ms > total * 60000 ? "atraso" : "ok");
  d.getElementById("rFaseNome").textContent = `${fase.emo} ${fase.nome}`;
  d.getElementById("rFase").textContent = mmss(msF);
  const sobra = fase.min * 60000 - msF;
  d.getElementById("rFase").className = "grande " + (sobra < 0 ? "atraso" : "ok");
  d.getElementById("rFaseMeta").textContent = sobra < 0 ? `passou ${Math.ceil(-sobra / 60000)} min do previsto (${fase.min} min)` : `previsto: ${fase.min} min`;
}
setInterval(atualizarRelogio, 1000);
selecionarParte(parteUrl);
addEventListener("beforeunload", () => { if (inicioSessao && Object.keys(estado).length) salvar(); if (janelaNotas && !janelaNotas.closed) janelaNotas.close(); });
})();
