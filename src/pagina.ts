// pagina.ts — a interface é um LABORATÓRIO DE BIOARTE: parede de
// azulejos verde-menta, bancada de madeira, incubadora de vidro com
// prateleiras e placas de Petri coloridas (etiquetas manuscritas),
// luminária de cultivo e um caderno de bancada em prancheta com os
// controles (luz, nutrientes, temperatura, dias). Mexer nos sliders
// chama POST /api/cultivo e as colônias crescem na placa. Sem CDN,
// sem fonte externa.

export const PAGINA_HTML = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>ARA 895 — Bioarte · laboratório de placas</title>
<style>
  * { box-sizing: border-box; }
  body { margin:0; color:#274e4a;
         font-family: Georgia, "Times New Roman", serif;
         background:
           repeating-linear-gradient(0deg, #cfe3d8 0 46px, #bcd4c6 46px 48px),
           repeating-linear-gradient(90deg, #d7e9de 0 46px, #c2d9cb 46px 48px);
         background-color:#cfe3d8; }
  .lab { max-width:1160px; margin:0 auto; padding:18px 16px 0; }
  /* placa de esmalte na parede */
  .placa-parede { display:inline-block; background:#1f5f5b; color:#f7f2e2;
    border:3px solid #f7f2e2; outline:2px solid #1f5f5b; border-radius:6px;
    padding:8px 20px 10px; box-shadow:0 4px 10px rgba(31,63,59,.35); }
  .placa-parede h1 { margin:0; font-size:25px; letter-spacing:.04em; font-weight:700; }
  .placa-parede h1 b { color:#ffd66e; }
  .placa-parede small { display:block; font-family:ui-monospace, Menlo, monospace;
    font-size:11.5px; letter-spacing:.14em; text-transform:uppercase; opacity:.9; }
  .topo { display:flex; justify-content:space-between; align-items:flex-start; gap:16px; }
  .cartaz { background:#fffdf2; border:2px solid #c0392b; border-radius:4px;
    padding:8px 14px; max-width:300px; transform:rotate(1.2deg);
    box-shadow:0 3px 8px rgba(0,0,0,.18); font-size:13px; line-height:1.45; }
  .cartaz b { color:#c0392b; letter-spacing:.08em; }
  .sala { display:grid; grid-template-columns:1.5fr 1fr; gap:22px; margin-top:20px;
          align-items:start; }
  /* incubadora de vidro */
  .incubadora { position:relative; background:linear-gradient(180deg,#eef6f1,#dcebe2);
    border:5px solid #7fa393; border-radius:14px; padding:16px 18px 10px;
    box-shadow:inset 0 0 0 2px #ffffff88, inset 0 -30px 50px #b9d2c355,
               0 16px 30px rgba(31,63,59,.28); }
  .incubadora::before { content:""; position:absolute; top:0; left:6%; width:26%; height:100%;
    background:linear-gradient(100deg, transparent, #ffffff55 45%, transparent 70%);
    pointer-events:none; border-radius:14px; }
  .incubadora .rotulo-inc { display:flex; justify-content:space-between; align-items:center;
    font-family:ui-monospace, Menlo, monospace; font-size:12px; letter-spacing:.16em;
    text-transform:uppercase; color:#4c7268; }
  .termometro { background:#fffdf2; border:1.5px solid #9db8ad; border-radius:12px;
    padding:2px 12px; color:#274e4a; letter-spacing:0; font-size:13px; }
  .luminaria { height:14px; margin:12px 4px 2px; border-radius:7px; background:#8a97a0;
    position:relative; box-shadow:0 2px 4px rgba(0,0,0,.25); }
  .luminaria i { position:absolute; inset:3px 10px; border-radius:4px; background:#ffe9a8;
    box-shadow:0 10px 34px 12px rgba(255,214,110,.55); transition:opacity .2s; }
  .prateleira { border-bottom:7px solid #a8c3b6; border-radius:3px;
    display:flex; justify-content:space-around; align-items:flex-end;
    padding:14px 2px 0; min-height:196px; }
  .prateleira.baixa { min-height:186px; }
  /* placa de Petri */
  .petri { text-align:center; cursor:pointer; background:none; border:none;
           font:inherit; color:inherit; padding:0; }
  .petri .vidro { position:relative; width:150px; height:150px; margin:0 auto;
    border-radius:50%; background:#eef3ee; border:4px solid #b9cdc2;
    box-shadow:0 7px 12px rgba(31,63,59,.30), inset 0 0 0 3px #ffffffaa;
    transition:transform .15s; }
  .petri:hover .vidro { transform:translateY(-3px); }
  .petri.selecionada .vidro { border-color:#d9a441;
    box-shadow:0 0 0 3px #ffd66e, 0 10px 16px rgba(31,63,59,.35); }
  .petri .agar { position:absolute; inset:7px; border-radius:50%; overflow:hidden; }
  .petri .colonia { position:absolute; border-radius:50%; transform:translate(-50%,-50%); }
  .petri .brilho { position:absolute; top:10px; left:20px; width:64px; height:26px;
    border-radius:50%; background:#ffffff; opacity:.55; transform:rotate(-28deg);
    pointer-events:none; }
  .petri .etiqueta { display:inline-block; margin-top:-16px; position:relative;
    background:#fffdf2; border:1px solid #cbbf9d; border-radius:3px; padding:1px 9px 2px;
    font-family:"Segoe Print","Comic Sans MS",cursive; font-size:12.5px; color:#4a4232;
    transform:rotate(-1.5deg); box-shadow:0 2px 3px rgba(0,0,0,.15); }
  .petri .cobertura { display:block; font-family:ui-monospace, Menlo, monospace;
    font-size:12px; color:#4c7268; margin-top:3px; }
  .frasco { text-align:center; font-family:ui-monospace, monospace; font-size:11px; color:#4c7268; }
  .frasco .corpo { width:52px; height:86px; margin:0 auto; border:3px solid #9db8ad;
    border-top:none; border-radius:6px 6px 12px 12px; position:relative; overflow:hidden;
    background:#f4faf6; }
  .frasco .liquido { position:absolute; left:0; right:0; bottom:0; height:58%; }
  .frasco .gargalo { width:22px; height:20px; margin:0 auto; border:3px solid #9db8ad;
    border-bottom:none; background:#f4faf6; }
  /* caderno de bancada (prancheta) */
  .prancheta { background:#b07a45; border-radius:10px; padding:26px 14px 14px;
    position:relative; box-shadow:0 16px 30px rgba(74,50,20,.35);
    background-image:repeating-linear-gradient(90deg,#b07a45 0 34px,#a5713f 34px 36px); }
  .prancheta .presilha { position:absolute; top:-8px; left:50%; transform:translateX(-50%);
    width:110px; height:30px; background:#8a97a0; border-radius:8px;
    box-shadow:inset 0 -4px 6px rgba(0,0,0,.3), 0 2px 4px rgba(0,0,0,.3); }
  .folha { background:#fffdf2; border-radius:3px; padding:16px 18px 14px;
    background-image:repeating-linear-gradient(180deg, transparent 0 27px, #d9e4ec 27px 28px);
    box-shadow:0 3px 8px rgba(0,0,0,.25); }
  .folha h2 { margin:0 0 2px; font-size:19px; }
  .folha .cientifico { font-style:italic; color:#6b6250; font-size:14px; }
  .controle { margin-top:13px; }
  .controle label { display:flex; justify-content:space-between; font-size:14.5px;
    font-weight:700; }
  .controle output { font-family:ui-monospace, Menlo, monospace; font-weight:400;
    color:#1f5f5b; }
  .controle input[type=range] { width:100%; accent-color:#1f5f5b; height:26px; }
  .leitura { display:grid; grid-template-columns:1fr 1fr; gap:8px 14px; margin-top:16px;
    border-top:2px dashed #cbbf9d; padding-top:12px; }
  .leitura .grande { grid-column:1 / -1; display:flex; align-items:baseline; gap:12px; }
  .leitura .grande b { font-size:42px; color:#1f5f5b; line-height:1; }
  .leitura .item { font-size:14px; }
  .leitura .item b { display:block; font-family:ui-monospace, Menlo, monospace;
    font-size:16px; color:#274e4a; }
  .risco-barra { height:10px; background:#e9e2cf; border:1px solid #cbbf9d;
    border-radius:5px; overflow:hidden; margin-top:3px; }
  .risco-barra i { display:block; height:100%; background:#7d8c5c; transition:width .25s; }
  .carimbo { display:inline-block; margin-top:14px; border:2.5px solid #3f9d4e; color:#2e7d3b;
    border-radius:4px; padding:2px 10px; font-family:ui-monospace, monospace; font-size:12px;
    letter-spacing:.12em; text-transform:uppercase; transform:rotate(-2deg); }
  .carimbo.alerta { border-color:#c0392b; color:#c0392b; }
  /* bancada de madeira */
  .bancada { margin-top:22px; height:34px; border-radius:4px;
    background:repeating-linear-gradient(90deg,#9c6a38 0 120px,#8f6132 120px 123px);
    box-shadow:0 10px 18px rgba(74,50,20,.35), inset 0 3px 0 #c08d52; }
  footer { padding:14px 4px 26px; font-size:13.5px; color:#3d5f57; line-height:1.55;
    max-width:900px; }
  @media (max-width:920px){ .sala{grid-template-columns:1fr;} .topo{flex-direction:column;} }
</style>
</head>
<body>
<div class="lab">
  <div class="topo">
    <div class="placa-parede">
      <h1>ARA <b>895</b> — Bioarte</h1>
      <small>laboratório de placas · 127.0.0.1:8950</small>
    </div>
    <div class="cartaz"><b>BIOSEGURANÇA</b><br>
      Só organismos BSL-1 da lista. Placa sempre selada.
      Nunca liberar cultura no ambiente.</div>
  </div>

  <div class="sala">
    <section class="incubadora" aria-label="Incubadora com placas de Petri">
      <div class="rotulo-inc"><span>Incubadora · “Jardim em placas”</span>
        <span class="termometro" id="termometro">— °C</span></div>
      <div class="luminaria"><i id="lampada"></i></div>
      <div class="prateleira" id="prateleira-alta"></div>
      <div class="prateleira baixa" id="prateleira-baixa"></div>
    </section>

    <section class="prancheta" aria-label="Caderno de bancada">
      <div class="presilha"></div>
      <div class="folha">
        <h2 id="nome-placa">carregando a bancada…</h2>
        <div class="cientifico" id="cientifico"></div>

        <div class="controle">
          <label for="luz-horas">Luz por dia <output id="luz-horas-valor"></output></label>
          <input type="range" id="luz-horas" min="0" max="24" step="0.5">
        </div>
        <div class="controle">
          <label for="lux">Intensidade da luminária <output id="lux-valor"></output></label>
          <input type="range" id="lux" min="0" max="12000" step="100">
        </div>
        <div class="controle">
          <label for="nutrientes">Nutrientes do meio <output id="nutrientes-valor"></output></label>
          <input type="range" id="nutrientes" min="0" max="100" step="1">
        </div>
        <div class="controle">
          <label for="temperatura">Temperatura <output id="temperatura-valor"></output></label>
          <input type="range" id="temperatura" min="5" max="40" step="0.5">
        </div>
        <div class="controle">
          <label for="dias">Dias de cultivo <output id="dias-valor"></output></label>
          <input type="range" id="dias" min="0" max="30" step="0.5">
        </div>

        <div class="leitura">
          <div class="grande"><b id="cobertura">—</b><span>de cobertura da placa<br>
            <span id="fase"></span></span></div>
          <div class="item">biomassa<b id="biomassa">—</b></div>
          <div class="item">taxa de crescimento<b id="taxa">—</b></div>
          <div class="item">risco de contaminação
            <div class="risco-barra"><i id="risco-barra"></i></div>
            <b id="risco">—</b></div>
          <div class="item">50% da capacidade em<b id="meio-tempo">—</b></div>
        </div>
        <span class="carimbo" id="carimbo">checando ética…</span>
      </div>
    </section>
  </div>

  <div class="bancada"></div>
  <footer>Arte viva simulada: crescimento logístico por luz, nutrientes e
  temperatura, só com organismos seguros BSL-1 (levedura, chlorella, SCOBY de
  kombucha, musgo e micélio culinário). É uma simulação educacional — não
  substitui protocolo laboratorial, e cultura de verdade nunca é liberada no
  ambiente. Clique numa placa da incubadora e ajuste os controles do caderno:
  cada ajuste recalcula na API local (<code>POST /api/cultivo</code>), sem nada
  sair desta máquina.</footer>
</div>

<script>
"use strict";
var experimento = null, resultados = [], selecionada = 0, timer = null;
var $ = function (id) { return document.getElementById(id); };
function pct(v, casas) { return v.toFixed(casas === undefined ? 1 : casas).replace(".", ",") + "%"; }

// PRNG determinístico (mesma ideia do núcleo): colônias estáveis por placa.
function prng(semente) {
  var estado = semente >>> 0;
  return function () {
    estado = (estado + 0x6d2b79f5) >>> 0;
    var t = estado;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function sementeDe(texto) {
  var h = 2166136261;
  for (var i = 0; i < texto.length; i++) {
    h ^= texto.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function desenharPlaca(resultado, indice) {
  var placa = resultado.placa;
  var botao = document.createElement("button");
  botao.type = "button";
  botao.className = "petri" + (indice === selecionada ? " selecionada" : "");
  botao.title = placa.id + " · " + placa.rotulo + " — clique para ajustar no caderno";
  var vidro = document.createElement("div"); vidro.className = "vidro";
  var agar = document.createElement("div"); agar.className = "agar";
  agar.style.background = resultado.corHex;
  var aleatorio = prng(sementeDe(placa.id + "|" + placa.organismo));
  var colonias = Math.round(6 + resultado.coberturaPct * 1.5);
  for (var i = 0; i < colonias; i++) {
    var angulo = aleatorio() * Math.PI * 2;
    var distancia = Math.sqrt(aleatorio()) * 42;
    var colonia = document.createElement("div");
    colonia.className = "colonia";
    var tamanho = 3 + aleatorio() * 9 * (0.4 + resultado.intensidadeCor);
    colonia.style.width = tamanho + "%";
    colonia.style.height = tamanho + "%";
    colonia.style.left = (50 + Math.cos(angulo) * distancia) + "%";
    colonia.style.top = (50 + Math.sin(angulo) * distancia) + "%";
    colonia.style.background = resultado.organismo.cor;
    colonia.style.opacity = (0.35 + aleatorio() * 0.6).toFixed(2);
    agar.appendChild(colonia);
  }
  var brilho = document.createElement("div"); brilho.className = "brilho";
  vidro.appendChild(agar); vidro.appendChild(brilho);
  var etiqueta = document.createElement("span"); etiqueta.className = "etiqueta";
  etiqueta.textContent = placa.id + " · " + placa.rotulo;
  var cobertura = document.createElement("span"); cobertura.className = "cobertura";
  cobertura.textContent = "cobertura " + pct(resultado.coberturaPct) + " · dia " + placa.dias;
  botao.appendChild(vidro); botao.appendChild(etiqueta); botao.appendChild(cobertura);
  botao.onclick = function () { selecionada = indice; sincronizarControles(); desenhar(); };
  return botao;
}

function frasco(cor, rotulo) {
  var div = document.createElement("div"); div.className = "frasco";
  div.innerHTML = '<div class="gargalo"></div><div class="corpo">' +
    '<div class="liquido" style="background:' + cor + '"></div></div>' + rotulo;
  return div;
}

function desenhar() {
  var alta = $("prateleira-alta"), baixa = $("prateleira-baixa");
  alta.innerHTML = ""; baixa.innerHTML = "";
  resultados.forEach(function (resultado, i) {
    (i < 3 ? alta : baixa).appendChild(desenharPlaca(resultado, i));
  });
  baixa.appendChild(frasco("#a8c69f", "meio mineral"));
  baixa.appendChild(frasco("#e3b778", "chá adoçado"));
  mostrarLeitura();
}

function mostrarLeitura() {
  var r = resultados[selecionada];
  if (!r) return;
  $("nome-placa").textContent = r.placa.id + " · " + r.placa.rotulo;
  $("cientifico").textContent = r.organismo.nome + " (" + r.organismo.cientifico + ") · " +
    (r.placa.meio || r.organismo.meioSugerido);
  $("cobertura").textContent = pct(r.coberturaPct);
  $("fase").textContent = "fase " + r.fase;
  $("biomassa").textContent = r.biomassaMg + " mg";
  $("taxa").textContent = "r = " + r.taxaDia.toFixed(3).replace(".", ",") + "/dia";
  $("risco").textContent = r.riscoContaminacaoPct + "% (" + r.nivelRisco + ")";
  var barra = $("risco-barra");
  barra.style.width = r.riscoContaminacaoPct + "%";
  barra.style.background = r.nivelRisco === "alto" ? "#c0392b" :
    r.nivelRisco === "moderado" ? "#d9a441" : "#7d8c5c";
  $("meio-tempo").textContent = r.diasPara50 === null ? "— (sem crescimento)" :
    "~" + r.diasPara50.toFixed(1).replace(".", ",") + " dias";
  $("termometro").textContent = r.placa.temperaturaC + " °C · ótimo " + r.organismo.tempOtimaC + " °C";
  $("lampada").style.opacity = Math.min(1, 0.15 + r.placa.intensidadeLux / 9000);
}

function sincronizarControles() {
  var p = experimento.placas[selecionada];
  $("luz-horas").value = p.luzHoras;
  $("lux").value = p.intensidadeLux;
  $("nutrientes").value = p.nutrientesPct;
  $("temperatura").value = p.temperaturaC;
  $("dias").value = p.dias;
  rotularControles();
}
function rotularControles() {
  $("luz-horas-valor").textContent = $("luz-horas").value.replace(".", ",") + " h/dia";
  $("lux-valor").textContent = $("lux").value + " lux";
  $("nutrientes-valor").textContent = $("nutrientes").value + "%";
  $("temperatura-valor").textContent = $("temperatura").value.replace(".", ",") + " °C";
  $("dias-valor").textContent = $("dias").value.replace(".", ",") + " dias";
}

function recalcular() {
  var p = experimento.placas[selecionada];
  p.luzHoras = Number($("luz-horas").value);
  p.intensidadeLux = Number($("lux").value);
  p.nutrientesPct = Number($("nutrientes").value);
  p.temperaturaC = Number($("temperatura").value);
  p.dias = Number($("dias").value);
  rotularControles();
  clearTimeout(timer);
  timer = setTimeout(function () {
    fetch("/api/cultivo", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(experimento)
    }).then(function (resp) { return resp.json(); }).then(function (dados) {
      if (dados.erro) { $("carimbo").textContent = dados.erro; return; }
      resultados = dados.resultados;
      var problemas = dados.etica || [];
      var carimbo = $("carimbo");
      if (problemas.length === 0) {
        carimbo.textContent = "ética ok · BSL-1 · descarte declarado";
        carimbo.className = "carimbo";
      } else {
        carimbo.textContent = problemas[0].nivel + ": " + problemas[0].mensagem;
        carimbo.className = "carimbo alerta";
      }
      desenhar();
    }).catch(function () {
      $("carimbo").textContent = "sem contato com a API local";
      $("carimbo").className = "carimbo alerta";
    });
  }, 120);
}

["luz-horas", "lux", "nutrientes", "temperatura", "dias"].forEach(function (id) {
  $(id).addEventListener("input", recalcular);
});

fetch("/api/demo").then(function (resp) { return resp.json(); }).then(function (dados) {
  experimento = dados.experimento;
  resultados = dados.resultados;
  sincronizarControles();
  desenhar();
  var carimbo = $("carimbo");
  carimbo.textContent = (dados.etica && dados.etica.length)
    ? dados.etica[0].mensagem : "ética ok · BSL-1 · descarte declarado";
}).catch(function () {
  $("nome-placa").textContent = "não consegui falar com a API local.";
});
</script>
</body>
</html>
`;
