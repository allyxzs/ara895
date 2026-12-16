// cultivo.ts — núcleo do ARA 895 Bioarte.
//
// Cultivo SIMULADO de organismos seguros (BSL-1) para arte viva:
// crescimento logístico da cobertura da placa, com taxa modulada por
// saturação de luz (dose em lux·h/dia), saturação de nutrientes e um
// ótimo gaussiano de temperatura. Também estima biomassa, fase,
// intensidade de cor, risco heurístico de contaminação e valida a
// ética/biossegurança básica (lista fechada de organismos, descarte
// declarado, proibição de liberação ambiental).
//
// É uma simulação educacional/artística: não substitui protocolo
// laboratorial nem avaliação de biossegurança de verdade.

export type Tampa = "selada" | "semiaberta" | "aberta";
export type DestinoFinal =
  | "autoclave"
  | "coleta-laboratorial"
  | "compostagem-controlada"
  | "liberacao-ambiente"
  | "indefinido";
export type OrigemOrganismo = "comercial-bsl1" | "coleta-ambiente" | "desconhecida";

export interface Organismo {
  id: string;
  nome: string;
  cientifico: string;
  cor: string; // cor plena da colônia madura
  taxaMaxDia: number; // r máximo da logística, por dia
  tempOtimaC: number;
  toleranciaTempC: number; // largura do ótimo gaussiano
  dependenciaLuz: number; // 0 = vive no escuro, 1 = fotossintético
  biomassaMaxMg: number; // biomassa com a placa 100% coberta
  meioSugerido: string;
  nota: string;
}

// Lista FECHADA de organismos seguros para bioarte doméstica/artística.
// Qualquer organismo fora daqui é erro de validação — de propósito.
export const ORGANISMOS: Record<string, Organismo> = {
  levedura: {
    id: "levedura",
    nome: "Levedura de pão",
    cientifico: "Saccharomyces cerevisiae",
    cor: "#d9a441",
    taxaMaxDia: 0.85,
    tempOtimaC: 28,
    toleranciaTempC: 7,
    dependenciaLuz: 0.1,
    biomassaMaxMg: 420,
    meioSugerido: "ágar com açúcar e extrato de malte",
    nota: "fermento de panificação comercial; colônias creme-douradas",
  },
  chlorella: {
    id: "chlorella",
    nome: "Chlorella",
    cientifico: "Chlorella vulgaris",
    cor: "#3f9d4e",
    taxaMaxDia: 0.55,
    tempOtimaC: 25,
    toleranciaTempC: 6,
    dependenciaLuz: 1,
    biomassaMaxMg: 260,
    meioSugerido: "meio mineral tipo Bold/BBM em ágar",
    nota: "microalga fotossintética; o verde só vem com luz",
  },
  scoby: {
    id: "scoby",
    nome: "SCOBY de kombucha",
    cientifico: "cultura simbiótica de kombucha",
    cor: "#c97b4a",
    taxaMaxDia: 0.32,
    tempOtimaC: 26,
    toleranciaTempC: 6,
    dependenciaLuz: 0.25,
    biomassaMaxMg: 650,
    meioSugerido: "chá adoçado com vinagre de arranque",
    nota: "película de celulose bacteriana âmbar, cresce devagar",
  },
  musgo: {
    id: "musgo",
    nome: "Musgo de jardim",
    cientifico: "Bryophyta spp.",
    cor: "#6a8f3c",
    taxaMaxDia: 0.18,
    tempOtimaC: 20,
    toleranciaTempC: 7,
    dependenciaLuz: 0.9,
    biomassaMaxMg: 180,
    meioSugerido: "ágar pobre ou papel filtro úmido",
    nota: "tapete verde lento; gosta de luz difusa e frescor",
  },
  micelio: {
    id: "micelio",
    nome: "Micélio culinário",
    cientifico: "Pleurotus ostreatus (shimeji)",
    cor: "#e0cfa3",
    taxaMaxDia: 0.45,
    tempOtimaC: 24,
    toleranciaTempC: 6,
    dependenciaLuz: 0.1,
    biomassaMaxMg: 380,
    meioSugerido: "ágar batata-dextrose (PDA)",
    nota: "rede de hifas creme; prefere penumbra",
  },
};

export const IDS_ORGANISMOS = Object.keys(ORGANISMOS);

export interface Placa {
  id: string;
  rotulo: string;
  organismo: string;
  luzHoras: number; // horas de luz por dia, 0–24
  intensidadeLux: number; // 0–50000
  nutrientesPct: number; // riqueza do meio, 0–100
  temperaturaC: number; // 0–45
  dias: number; // tempo de cultivo, 0–60
  inoculoPct: number; // cobertura inicial, 0,1–50
  tampa: Tampa;
  manipulacoes: number; // aberturas/manuseios, 0–20
  meio?: string;
}

export interface Experimento {
  titulo: string;
  dataReferencia: string;
  origemOrganismo: OrigemOrganismo;
  destinoFinal: DestinoFinal;
  placas: Placa[];
}

export interface PontoSerie {
  dia: number;
  coberturaPct: number;
}

export interface ResultadoPlaca {
  placa: Placa;
  organismo: Organismo;
  doseLuzLuxHora: number;
  fatorLuz: number;
  fatorNutrientes: number;
  fatorTemperatura: number;
  taxaDia: number; // r efetivo, por dia
  capacidadePct: number; // K da logística (cobertura máxima)
  coberturaPct: number;
  biomassaMg: number;
  fase: string;
  intensidadeCor: number; // 0–1
  corHex: string; // cor do ágar tingido pela colônia
  riscoContaminacaoPct: number;
  nivelRisco: "baixo" | "moderado" | "alto";
  fatoresRisco: string[];
  diasPara50: number | null; // dias até 50% da capacidade
  diasPara90: number | null;
  serie: PontoSerie[];
}

export interface Problema {
  nivel: "erro" | "aviso";
  mensagem: string;
}

export interface Resumo {
  placas: number;
  coberturaMediaPct: number;
  biomassaTotalMg: number;
  placaMaisCoberta: string;
  riscoMaximoPct: number;
}

const COR_AGAR = "#f2ead8";

function limitar(valor: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, valor));
}

function numero(valor: unknown, campo: string): number {
  if (typeof valor !== "number" || !Number.isFinite(valor)) {
    throw new Error(`campo "${campo}" precisa ser um número`);
  }
  return valor;
}

function faixa(valor: number, campo: string, min: number, max: number): number {
  if (valor < min || valor > max) {
    throw new Error(`campo "${campo}" fora da faixa ${min}–${max}: ${valor}`);
  }
  return valor;
}

function texto(valor: unknown, campo: string, padrao: string): string {
  if (valor === undefined || valor === null) return padrao;
  if (typeof valor !== "string" || valor.trim() === "") {
    throw new Error(`campo "${campo}" precisa ser um texto não vazio`);
  }
  return valor.trim();
}

export function placaDeJson(bruto: unknown, indice: number): Placa {
  if (typeof bruto !== "object" || bruto === null || Array.isArray(bruto)) {
    throw new Error(`placa ${indice + 1}: precisa ser um objeto JSON`);
  }
  const p = bruto as Record<string, unknown>;
  const organismo = texto(p.organismo, "organismo", "");
  if (!ORGANISMOS[organismo]) {
    throw new Error(
      `organismo "${organismo}" fora da lista segura BSL-1 (${IDS_ORGANISMOS.join(", ")}); ` +
        "o ARA 895 só simula organismos dessa lista",
    );
  }
  const tampa = texto(p.tampa, "tampa", "selada");
  if (tampa !== "selada" && tampa !== "semiaberta" && tampa !== "aberta") {
    throw new Error(`campo "tampa" precisa ser selada, semiaberta ou aberta: ${tampa}`);
  }
  return {
    id: texto(p.id, "id", `P-${String(indice + 1).padStart(2, "0")}`),
    rotulo: texto(p.rotulo, "rotulo", ORGANISMOS[organismo].nome),
    organismo,
    luzHoras: faixa(numero(p.luzHoras ?? 12, "luzHoras"), "luzHoras", 0, 24),
    intensidadeLux: faixa(numero(p.intensidadeLux ?? 3000, "intensidadeLux"), "intensidadeLux", 0, 50000),
    nutrientesPct: faixa(numero(p.nutrientesPct ?? 60, "nutrientesPct"), "nutrientesPct", 0, 100),
    temperaturaC: faixa(numero(p.temperaturaC ?? 24, "temperaturaC"), "temperaturaC", 0, 45),
    dias: faixa(numero(p.dias ?? 7, "dias"), "dias", 0, 60),
    inoculoPct: faixa(numero(p.inoculoPct ?? 2, "inoculoPct"), "inoculoPct", 0.1, 50),
    tampa: tampa as Tampa,
    manipulacoes: faixa(numero(p.manipulacoes ?? 1, "manipulacoes"), "manipulacoes", 0, 20),
    meio: p.meio === undefined ? undefined : texto(p.meio, "meio", ""),
  };
}

export function experimentoDeJson(bruto: unknown): Experimento {
  if (typeof bruto !== "object" || bruto === null || Array.isArray(bruto)) {
    throw new Error("o experimento precisa ser um objeto JSON com a lista \"placas\"");
  }
  const e = bruto as Record<string, unknown>;
  if (!Array.isArray(e.placas) || e.placas.length === 0) {
    throw new Error("campo \"placas\" precisa ser uma lista com pelo menos uma placa");
  }
  if (e.placas.length > 24) {
    throw new Error(`placas demais para uma bancada: ${e.placas.length} (máximo 24)`);
  }
  const origem = texto(e.origemOrganismo, "origemOrganismo", "comercial-bsl1");
  if (origem !== "comercial-bsl1" && origem !== "coleta-ambiente" && origem !== "desconhecida") {
    throw new Error(`campo "origemOrganismo" inválido: ${origem}`);
  }
  const destino = texto(e.destinoFinal, "destinoFinal", "indefinido");
  const destinos = ["autoclave", "coleta-laboratorial", "compostagem-controlada", "liberacao-ambiente", "indefinido"];
  if (!destinos.includes(destino)) {
    throw new Error(`campo "destinoFinal" inválido: ${destino} (use ${destinos.join(", ")})`);
  }
  const placas = e.placas.map((p, i) => placaDeJson(p, i));
  const ids = new Set<string>();
  for (const placa of placas) {
    if (ids.has(placa.id)) throw new Error(`id de placa repetido: ${placa.id}`);
    ids.add(placa.id);
  }
  return {
    titulo: texto(e.titulo, "titulo", "Experimento sem título"),
    dataReferencia: texto(e.dataReferencia, "dataReferencia", "2026-12-16"),
    origemOrganismo: origem as OrigemOrganismo,
    destinoFinal: destino as DestinoFinal,
    placas,
  };
}

// ---- modelo de crescimento -------------------------------------------------

/** Saturação de luz: dose diária (lux·h) com retorno decrescente. */
export function saturacaoLuz(doseLuxHora: number): number {
  return doseLuxHora / (doseLuxHora + 8000);
}

/** Fator de luz conforme a dependência do organismo (0–1). */
export function fatorLuz(organismo: Organismo, luzHoras: number, intensidadeLux: number): number {
  const sat = saturacaoLuz(luzHoras * intensidadeLux);
  const dep = organismo.dependenciaLuz;
  // Fotossintéticos precisam da dose; quem vive no escuro é levemente
  // inibido por luz forte (dessecação/estresse), nunca zerado.
  return limitar((1 - dep) + dep * sat - (1 - dep) * 0.2 * sat, 0.01, 1);
}

/** Saturação de nutrientes do meio (0–1). */
export function fatorNutrientes(nutrientesPct: number): number {
  return nutrientesPct / (nutrientesPct + 10);
}

/** Ótimo gaussiano de temperatura (0–1). */
export function fatorTemperatura(organismo: Organismo, temperaturaC: number): number {
  const desvio = (temperaturaC - organismo.tempOtimaC) / organismo.toleranciaTempC;
  return Math.exp(-desvio * desvio);
}

/** Cobertura logística no dia t: K / (1 + ((K−C0)/C0)·e^(−r·t)). */
export function coberturaEm(capacidadePct: number, inoculoPct: number, taxaDia: number, dia: number): number {
  if (dia <= 0) return inoculoPct;
  const razao = (capacidadePct - inoculoPct) / inoculoPct;
  return capacidadePct / (1 + razao * Math.exp(-taxaDia * dia));
}

function diasParaFracao(capacidadePct: number, inoculoPct: number, taxaDia: number, fracao: number): number | null {
  if (taxaDia <= 0.0001) return null;
  const razao = (capacidadePct - inoculoPct) / inoculoPct;
  const t = Math.log(razao * (fracao / (1 - fracao))) / taxaDia;
  return Math.max(0, t);
}

function faseDe(coberturaPct: number, capacidadePct: number, taxaDia: number): string {
  if (taxaDia < 0.02) return "dormente (condições fora do ponto)";
  const fracao = coberturaPct / capacidadePct;
  if (fracao < 0.05) return "latência";
  if (fracao < 0.55) return "exponencial";
  if (fracao < 0.9) return "desaceleração";
  return "platô (estacionária)";
}

function hexParaRgb(hex: string): [number, number, number] {
  return [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];
}

/** Mistura a cor do ágar com a da colônia pela intensidade (0–1). */
export function corMisturada(corColonia: string, intensidade: number): string {
  const [r1, g1, b1] = hexParaRgb(COR_AGAR);
  const [r2, g2, b2] = hexParaRgb(corColonia);
  const t = limitar(intensidade, 0, 1);
  const canal = (a: number, b: number) => Math.round(a + (b - a) * t).toString(16).padStart(2, "0");
  return `#${canal(r1, r2)}${canal(g1, g2)}${canal(b1, b2)}`;
}

function riscoDe(placa: Placa): { pct: number; fatores: string[] } {
  const fatores: string[] = [];
  let risco = { selada: 4, semiaberta: 14, aberta: 34 }[placa.tampa];
  fatores.push(`tampa ${placa.tampa}: +${risco}`);
  if (placa.manipulacoes > 0) {
    const extra = Math.min(placa.manipulacoes * 3, 30);
    risco += extra;
    fatores.push(`${placa.manipulacoes} manipulação(ões): +${extra}`);
  }
  if (placa.temperaturaC > 30) {
    const extra = (placa.temperaturaC - 30) * 1.5;
    risco += extra;
    fatores.push(`calor (${placa.temperaturaC}°C) favorece contaminantes: +${extra.toFixed(0)}`);
  }
  if (placa.nutrientesPct > 85) {
    const extra = (placa.nutrientesPct - 85) * 0.6;
    risco += extra;
    fatores.push(`meio muito rico também alimenta invasores: +${extra.toFixed(0)}`);
  }
  const tempo = Math.min(placa.dias * 0.35, 14);
  risco += tempo;
  fatores.push(`${placa.dias} dia(s) de exposição acumulada: +${tempo.toFixed(0)}`);
  return { pct: limitar(Math.round(risco), 1, 95), fatores };
}

export function simularPlaca(placa: Placa): ResultadoPlaca {
  const organismo = ORGANISMOS[placa.organismo];
  const fLuz = fatorLuz(organismo, placa.luzHoras, placa.intensidadeLux);
  const fNut = fatorNutrientes(placa.nutrientesPct);
  const fTemp = fatorTemperatura(organismo, placa.temperaturaC);
  const taxaDia = organismo.taxaMaxDia * fLuz * fNut * fTemp;
  // Meio pobre sustenta menos cobertura final, mesmo com tempo de sobra.
  const capacidadePct = 60 + 38 * fNut;
  const coberturaPct = coberturaEm(capacidadePct, placa.inoculoPct, taxaDia, placa.dias);
  const intensidadeCor = limitar(coberturaPct / capacidadePct, 0, 1);
  const risco = riscoDe(placa);

  const serie: PontoSerie[] = [];
  const diasInteiros = Math.floor(placa.dias);
  for (let dia = 0; dia <= diasInteiros; dia++) {
    serie.push({ dia, coberturaPct: coberturaEm(capacidadePct, placa.inoculoPct, taxaDia, dia) });
  }
  if (placa.dias > diasInteiros) {
    serie.push({ dia: placa.dias, coberturaPct });
  }

  return {
    placa,
    organismo,
    doseLuzLuxHora: placa.luzHoras * placa.intensidadeLux,
    fatorLuz: fLuz,
    fatorNutrientes: fNut,
    fatorTemperatura: fTemp,
    taxaDia,
    capacidadePct,
    coberturaPct,
    biomassaMg: Math.round(organismo.biomassaMaxMg * (coberturaPct / 100)),
    fase: faseDe(coberturaPct, capacidadePct, taxaDia),
    intensidadeCor,
    corHex: corMisturada(organismo.cor, intensidadeCor),
    riscoContaminacaoPct: risco.pct,
    nivelRisco: risco.pct < 20 ? "baixo" : risco.pct < 45 ? "moderado" : "alto",
    fatoresRisco: risco.fatores,
    diasPara50: diasParaFracao(capacidadePct, placa.inoculoPct, taxaDia, 0.5),
    diasPara90: diasParaFracao(capacidadePct, placa.inoculoPct, taxaDia, 0.9),
    serie,
  };
}

export function simularExperimento(experimento: Experimento): ResultadoPlaca[] {
  return experimento.placas.map(simularPlaca);
}

export function resumir(resultados: ResultadoPlaca[]): Resumo {
  const media = resultados.reduce((s, r) => s + r.coberturaPct, 0) / resultados.length;
  const maisCoberta = resultados.reduce((a, b) => (b.coberturaPct > a.coberturaPct ? b : a));
  return {
    placas: resultados.length,
    coberturaMediaPct: media,
    biomassaTotalMg: resultados.reduce((s, r) => s + r.biomassaMg, 0),
    placaMaisCoberta: `${maisCoberta.placa.id} ${maisCoberta.placa.rotulo}`,
    riscoMaximoPct: Math.max(...resultados.map((r) => r.riscoContaminacaoPct)),
  };
}

// ---- ética e biossegurança básica ------------------------------------------

export function avaliarEtica(experimento: Experimento, resultados?: ResultadoPlaca[]): Problema[] {
  const problemas: Problema[] = [];
  // Organismo fora da lista já é erro no parse; aqui reforçamos a regra
  // para experimentos montados em código.
  for (const placa of experimento.placas) {
    if (!ORGANISMOS[placa.organismo]) {
      problemas.push({
        nivel: "erro",
        mensagem: `${placa.id}: organismo "${placa.organismo}" fora da lista segura BSL-1 — não cultivar`,
      });
    }
  }
  if (experimento.destinoFinal === "liberacao-ambiente") {
    problemas.push({
      nivel: "erro",
      mensagem: "liberação no ambiente é proibida: cultura de laboratório nunca vai para o jardim, o ralo ou o lixo comum",
    });
  } else if (experimento.destinoFinal === "indefinido") {
    problemas.push({
      nivel: "aviso",
      mensagem: "destino final indefinido: declare o descarte (autoclave, coleta laboratorial ou compostagem controlada)",
    });
  }
  if (experimento.origemOrganismo === "desconhecida") {
    problemas.push({
      nivel: "erro",
      mensagem: "origem desconhecida: só cultive organismos comerciais identificados como BSL-1",
    });
  } else if (experimento.origemOrganismo === "coleta-ambiente") {
    problemas.push({
      nivel: "aviso",
      mensagem: "coleta do ambiente pode trazer contaminantes não identificados; prefira cultura comercial BSL-1",
    });
  }
  for (const placa of experimento.placas) {
    if (placa.tampa === "aberta") {
      problemas.push({
        nivel: "aviso",
        mensagem: `${placa.id} ${placa.rotulo}: placa aberta convida contaminação e espalha esporos — mantenha selada`,
      });
    }
    if (placa.temperaturaC >= 37) {
      problemas.push({
        nivel: "aviso",
        mensagem: `${placa.id} ${placa.rotulo}: ${placa.temperaturaC}°C é temperatura de corpo humano; bioarte doméstica não precisa disso`,
      });
    }
  }
  if (resultados) {
    for (const r of resultados) {
      if (r.nivelRisco === "alto") {
        problemas.push({
          nivel: "aviso",
          mensagem: `${r.placa.id} ${r.placa.rotulo}: risco de contaminação alto (${r.riscoContaminacaoPct}%) — se mudar cor/cheiro, descarte selada`,
        });
      }
    }
  }
  return problemas;
}

export const REGRAS_BIOSSEGURANCA = [
  "só organismos da lista BSL-1 (levedura, chlorella, SCOBY, musgo, micélio culinário)",
  "placa sempre selada; abrir só com técnica limpa e longe de comida",
  "nunca liberar cultura no ambiente, no ralo ou no lixo comum",
  "descarte declarado: autoclave, coleta laboratorial ou compostagem controlada",
  "mudou cor, cheiro ou textura de forma estranha: descarte selada, sem abrir para cheirar",
];

// ---- placa SVG determinística ----------------------------------------------

/** PRNG mulberry32: mesmas colônias em qualquer máquina. */
export function prng(semente: number): () => number {
  let estado = semente >>> 0;
  return () => {
    estado = (estado + 0x6d2b79f5) >>> 0;
    let t = estado;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function sementeDe(texto: string): number {
  let h = 2166136261;
  for (const ch of texto) {
    h ^= ch.codePointAt(0) ?? 0;
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function escaparSvg(texto: string): string {
  return texto
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

/** Uma placa de Petri em SVG: vidro, ágar tingido e colônias semeadas. */
export function placaSvg(resultado: ResultadoPlaca, cx: number, cy: number, raio: number): string {
  const { placa, organismo } = resultado;
  const aleatorio = prng(sementeDe(
    `${placa.id}|${placa.organismo}|${placa.luzHoras}|${placa.intensidadeLux}|` +
    `${placa.nutrientesPct}|${placa.temperaturaC}|${placa.dias}|${placa.inoculoPct}`,
  ));
  const colonias = Math.round(6 + resultado.coberturaPct * 1.5);
  const partes: string[] = [
    `  <g>`,
    `    <circle cx="${cx}" cy="${cy + 4}" r="${raio}" fill="#00000022"/>`,
    `    <circle cx="${cx}" cy="${cy}" r="${raio}" fill="#eef3ee" stroke="#9db8ad" stroke-width="3"/>`,
    `    <circle cx="${cx}" cy="${cy}" r="${(raio * 0.92).toFixed(1)}" fill="${resultado.corHex}"/>`,
  ];
  for (let i = 0; i < colonias; i++) {
    const angulo = aleatorio() * Math.PI * 2;
    const distancia = Math.sqrt(aleatorio()) * raio * 0.84;
    const x = cx + Math.cos(angulo) * distancia;
    const y = cy + Math.sin(angulo) * distancia;
    const r = 1.6 + aleatorio() * raio * 0.055 * (0.4 + resultado.intensidadeCor);
    const opacidade = (0.35 + aleatorio() * 0.6).toFixed(2);
    partes.push(
      `    <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="${organismo.cor}" fill-opacity="${opacidade}"/>`,
    );
    if (placa.organismo === "micelio" || placa.organismo === "musgo") {
      const ang2 = aleatorio() * Math.PI * 2;
      const comp = r * (2.2 + aleatorio() * 2);
      partes.push(
        `    <line x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${(x + Math.cos(ang2) * comp).toFixed(1)}" y2="${(y + Math.sin(ang2) * comp).toFixed(1)}" stroke="${organismo.cor}" stroke-width="1.1" stroke-opacity="0.55"/>`,
      );
    }
  }
  // brilho do vidro + etiqueta manuscrita
  partes.push(
    `    <path d="M ${cx - raio * 0.62} ${cy - raio * 0.55} A ${raio * 0.85} ${raio * 0.85} 0 0 1 ${cx - raio * 0.1} ${cy - raio * 0.86}" fill="none" stroke="#ffffff" stroke-width="${(raio * 0.07).toFixed(1)}" stroke-linecap="round" stroke-opacity="0.75"/>`,
    `    <rect x="${cx - raio * 0.52}" y="${cy + raio * 0.58}" width="${raio * 1.04}" height="${raio * 0.34}" rx="3" fill="#fffdf2" stroke="#cbbf9d"/>`,
    `    <text x="${cx}" y="${cy + raio * 0.74}" text-anchor="middle" font-family="'Segoe Print', 'Comic Sans MS', cursive" font-size="${(raio * 0.17).toFixed(1)}" fill="#4a4232">${escaparSvg(placa.id)} · ${escaparSvg(placa.rotulo)}</text>`,
    `    <text x="${cx}" y="${cy + raio * 0.88}" text-anchor="middle" font-family="monospace" font-size="${(raio * 0.13).toFixed(1)}" fill="#7a6f52">cobertura ${resultado.coberturaPct.toFixed(1).replace(".", ",")}% · dia ${placa.dias}</text>`,
    `  </g>`,
  );
  return partes.join("\n");
}

/** Bandeja SVG com todas as placas do experimento. */
export function bandejaSvg(experimento: Experimento, resultados: ResultadoPlaca[]): string {
  const colunas = Math.min(resultados.length, 3);
  const linhas = Math.ceil(resultados.length / colunas);
  const celula = 260;
  const largura = colunas * celula + 40;
  const altura = linhas * celula + 110;
  const placas = resultados.map((r, i) => {
    const cx = 20 + (i % colunas) * celula + celula / 2;
    const cy = 90 + Math.floor(i / colunas) * celula + celula / 2 - 10;
    return placaSvg(r, cx, cy, 108);
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${largura}" height="${altura}" viewBox="0 0 ${largura} ${altura}" role="img" aria-label="Bandeja de placas de Petri do ARA 895">
  <rect width="${largura}" height="${altura}" fill="#e9e2cf"/>
  <text x="20" y="42" font-family="Georgia, serif" font-size="25" font-weight="bold" fill="#274e4a">ARA 895 · Bioarte</text>
  <text x="20" y="68" font-family="Georgia, serif" font-size="15" fill="#6b6250">${escaparSvg(experimento.titulo)} — ${resultados.length} placa(s), referência ${escaparSvg(experimento.dataReferencia)}</text>
${placas.join("\n")}
</svg>
`;
}

// ---- formatação -------------------------------------------------------------

export function pct(valor: number, casas = 1): string {
  return `${valor.toFixed(casas).replace(".", ",")}%`;
}

export function relatorioCultivo(experimento: Experimento): string {
  const resultados = simularExperimento(experimento);
  const resumo = resumir(resultados);
  const problemas = avaliarEtica(experimento, resultados);
  const saida: string[] = [
    `ARA 895 — Bioarte · laboratório de placas`,
    `"${experimento.titulo}" · referência ${experimento.dataReferencia} · origem ${experimento.origemOrganismo} · destino ${experimento.destinoFinal}`,
    "",
  ];
  for (const r of resultados) {
    const p = r.placa;
    saida.push(
      `[${p.id}] ${p.rotulo} (${r.organismo.cientifico}) — cobertura ${pct(r.coberturaPct)} · biomassa ${r.biomassaMg} mg · fase ${r.fase} · risco ${r.riscoContaminacaoPct}% (${r.nivelRisco})`,
      `    luz ${p.luzHoras}h × ${p.intensidadeLux} lux (dose ${r.doseLuzLuxHora} lux·h, fator ${r.fatorLuz.toFixed(2)}) · ` +
        `nutrientes ${p.nutrientesPct}% (fator ${r.fatorNutrientes.toFixed(2)}) · ${p.temperaturaC}°C (fator ${r.fatorTemperatura.toFixed(2)}, ótimo ${r.organismo.tempOtimaC}°C)`,
      `    taxa r=${r.taxaDia.toFixed(3)}/dia · capacidade ${pct(r.capacidadePct)} · inóculo ${pct(p.inoculoPct)} · ${p.dias} dia(s) · cor ${r.corHex} (intensidade ${pct(r.intensidadeCor * 100, 0)})` +
        (r.diasPara50 !== null ? ` · 50% da capacidade em ~${r.diasPara50.toFixed(1).replace(".", ",")} dias` : ""),
    );
  }
  saida.push(
    "",
    `resumo: ${resumo.placas} placa(s) · cobertura média ${pct(resumo.coberturaMediaPct)} · biomassa total ${resumo.biomassaTotalMg} mg · mais coberta: ${resumo.placaMaisCoberta} · risco máximo ${resumo.riscoMaximoPct}%`,
    problemas.length === 0
      ? "ética/biossegurança: nenhum problema — lista BSL-1, descarte declarado, sem liberação ambiental"
      : "ética/biossegurança:\n" + problemas.map((p) => `  ${p.nivel}: ${p.mensagem}`).join("\n"),
  );
  return saida.join("\n") + "\n";
}

export function relatorioEtica(experimento: Experimento): { texto: string; temErro: boolean } {
  const resultados = simularExperimento(experimento);
  const problemas = avaliarEtica(experimento, resultados);
  const linhas = [
    `ARA 895 — Bioarte · ética e biossegurança de "${experimento.titulo}"`,
    "",
    "regras da bancada:",
    ...REGRAS_BIOSSEGURANCA.map((r) => `  - ${r}`),
    "",
    `origem: ${experimento.origemOrganismo} · destino final: ${experimento.destinoFinal}`,
    ...resultados.map(
      (r) => `  ${r.placa.id} ${r.placa.rotulo}: ${r.organismo.nome} (BSL-1), tampa ${r.placa.tampa}, risco ${r.riscoContaminacaoPct}% (${r.nivelRisco})`,
    ),
    "",
    problemas.length === 0
      ? "veredito: aprovado na checagem básica — pode cultivar na simulação e, na vida real, só com protocolo laboratorial de verdade"
      : "veredito:\n" + problemas.map((p) => `  ${p.nivel}: ${p.mensagem}`).join("\n"),
  ];
  return { texto: linhas.join("\n") + "\n", temErro: problemas.some((p) => p.nivel === "erro") };
}
