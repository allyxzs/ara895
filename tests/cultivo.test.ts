import assert from "node:assert/strict";
import test from "node:test";
import {
  ORGANISMOS,
  avaliarEtica,
  bandejaSvg,
  coberturaEm,
  corMisturada,
  experimentoDeJson,
  fatorLuz,
  fatorNutrientes,
  fatorTemperatura,
  placaSvg,
  saturacaoLuz,
  simularExperimento,
  simularPlaca,
} from "../src/cultivo.ts";
import type { Experimento, Placa } from "../src/cultivo.ts";

function placa(extra: Partial<Placa> = {}): Placa {
  return {
    id: "T-01", rotulo: "Teste", organismo: "chlorella",
    luzHoras: 12, intensidadeLux: 4000, nutrientesPct: 60,
    temperaturaC: 25, dias: 7, inoculoPct: 2, tampa: "selada",
    manipulacoes: 1, ...extra,
  };
}

function experimento(extra: Partial<Experimento> = {}): Experimento {
  return {
    titulo: "Teste", dataReferencia: "2026-12-16",
    origemOrganismo: "comercial-bsl1", destinoFinal: "autoclave",
    placas: [placa()], ...extra,
  };
}

test("lista segura tem os cinco organismos BSL-1", () => {
  assert.deepEqual(
    Object.keys(ORGANISMOS).sort(),
    ["chlorella", "levedura", "micelio", "musgo", "scoby"],
  );
});

test("saturação de luz e nutrientes têm retorno decrescente", () => {
  assert.equal(saturacaoLuz(0), 0);
  assert.ok(saturacaoLuz(8000) === 0.5);
  assert.ok(saturacaoLuz(80000) > 0.9 && saturacaoLuz(80000) < 1);
  assert.equal(fatorNutrientes(0), 0);
  assert.ok(fatorNutrientes(90) > fatorNutrientes(30));
  assert.ok(fatorNutrientes(100) < 1);
});

test("chlorella sem luz não cresce; levedura cresce no escuro", () => {
  const escuro = simularPlaca(placa({ luzHoras: 0, intensidadeLux: 0 }));
  const claro = simularPlaca(placa({ luzHoras: 14, intensidadeLux: 6000 }));
  assert.ok(claro.coberturaPct > escuro.coberturaPct + 20);
  assert.ok(escuro.taxaDia < 0.02);
  assert.match(escuro.fase, /dormente/);
  const levedura = simularPlaca(placa({ organismo: "levedura", luzHoras: 0, intensidadeLux: 0, temperaturaC: 28 }));
  assert.ok(levedura.coberturaPct > 15);
  // luz forte inibe levemente quem vive no escuro
  assert.ok(fatorLuz(ORGANISMOS.levedura, 24, 20000) < fatorLuz(ORGANISMOS.levedura, 0, 0));
});

test("temperatura tem ótimo: longe dele a taxa desaba", () => {
  assert.equal(fatorTemperatura(ORGANISMOS.chlorella, 25), 1);
  assert.ok(fatorTemperatura(ORGANISMOS.chlorella, 10) < 0.05);
  const frio = simularPlaca(placa({ temperaturaC: 8 }));
  const ideal = simularPlaca(placa({ temperaturaC: 25 }));
  assert.ok(ideal.coberturaPct > frio.coberturaPct + 20);
});

test("logística: começa no inóculo, sobe e satura na capacidade", () => {
  assert.equal(coberturaEm(90, 2, 0.4, 0), 2);
  const serie = [0, 2, 4, 8, 16, 40].map((d) => coberturaEm(90, 2, 0.4, d));
  for (let i = 1; i < serie.length; i++) assert.ok(serie[i] > serie[i - 1]);
  assert.ok(serie[serie.length - 1] < 90 && serie[serie.length - 1] > 89);
});

test("resultado completo: biomassa, cor, fase e série coerentes", () => {
  const r = simularPlaca(placa({ dias: 9 }));
  assert.ok(r.coberturaPct > r.placa.inoculoPct);
  assert.ok(r.biomassaMg > 0 && r.biomassaMg <= r.organismo.biomassaMaxMg);
  assert.ok(r.intensidadeCor > 0 && r.intensidadeCor < 1);
  assert.match(r.corHex, /^#[0-9a-f]{6}$/);
  assert.equal(r.serie.length, 10);
  assert.equal(r.serie[0].coberturaPct, 2);
  assert.ok(Math.abs(r.serie[9].coberturaPct - r.coberturaPct) < 1e-9);
  // diasPara50 realmente entrega metade da capacidade
  assert.ok(r.diasPara50 !== null);
  const noMeio = coberturaEm(r.capacidadePct, r.placa.inoculoPct, r.taxaDia, r.diasPara50);
  assert.ok(Math.abs(noMeio - r.capacidadePct / 2) < 0.01);
  assert.ok(r.diasPara90 !== null && r.diasPara90 > r.diasPara50);
});

test("cor mistura do ágar à colônia", () => {
  assert.equal(corMisturada("#3f9d4e", 0), "#f2ead8");
  assert.equal(corMisturada("#3f9d4e", 1), "#3f9d4e");
  assert.equal(corMisturada("#3f9d4e", 5), "#3f9d4e");
});

test("risco de contaminação: tampa aberta e manipulação pesam", () => {
  const selada = simularPlaca(placa());
  const aberta = simularPlaca(placa({ tampa: "aberta", manipulacoes: 8, temperaturaC: 34 }));
  assert.ok(aberta.riscoContaminacaoPct > selada.riscoContaminacaoPct + 30);
  assert.equal(aberta.nivelRisco, "alto");
  assert.ok(aberta.fatoresRisco.length >= 3);
});

test("organismo fora da lista segura é erro", () => {
  assert.throws(
    () => experimentoDeJson({ placas: [{ organismo: "bacillus-misterioso" }] }),
    /fora da lista segura BSL-1/,
  );
});

test("validação de faixas e estrutura do JSON", () => {
  assert.throws(() => experimentoDeJson({ placas: [] }), /pelo menos uma placa/);
  assert.throws(() => experimentoDeJson({ placas: [{ organismo: "musgo", luzHoras: 30 }] }), /luzHoras/);
  assert.throws(() => experimentoDeJson({ placas: [{ organismo: "musgo", dias: 90 }] }), /dias/);
  assert.throws(() => experimentoDeJson({ placas: [{ organismo: "musgo", tampa: "escancarada" }] }), /tampa/);
  assert.throws(
    () => experimentoDeJson({ placas: [{ id: "X", organismo: "musgo" }, { id: "X", organismo: "musgo" }] }),
    /repetido/,
  );
  const minimo = experimentoDeJson({ placas: [{ organismo: "musgo" }] });
  assert.equal(minimo.placas[0].id, "P-01");
  assert.equal(minimo.destinoFinal, "indefinido");
});

test("ética: liberação ambiental e origem desconhecida são erros", () => {
  const liberacao = avaliarEtica(experimento({ destinoFinal: "liberacao-ambiente" }));
  assert.ok(liberacao.some((p) => p.nivel === "erro" && /liberação no ambiente/.test(p.mensagem)));
  const origem = avaliarEtica(experimento({ origemOrganismo: "desconhecida" }));
  assert.ok(origem.some((p) => p.nivel === "erro"));
  const semDescarte = avaliarEtica(experimento({ destinoFinal: "indefinido" }));
  assert.ok(semDescarte.some((p) => p.nivel === "aviso" && /descarte/.test(p.mensagem)));
  const aberta = avaliarEtica(experimento({ placas: [placa({ tampa: "aberta" })] }));
  assert.ok(aberta.some((p) => /placa aberta/.test(p.mensagem)));
  assert.deepEqual(avaliarEtica(experimento()), []);
});

test("placa e bandeja SVG determinísticas com colônias", () => {
  const exp = experimento({ placas: [placa(), placa({ id: "T-02", organismo: "micelio" })] });
  const resultados = simularExperimento(exp);
  const svg = bandejaSvg(exp, resultados);
  assert.equal(svg, bandejaSvg(exp, simularExperimento(exp)));
  assert.match(svg, /^<svg /);
  assert.match(svg, /T-01 · Teste/);
  assert.match(svg, /cobertura [\d,]+% · dia 7/);
  const uma = placaSvg(resultados[0], 100, 100, 80);
  assert.equal(uma, placaSvg(resultados[0], 100, 100, 80));
  assert.ok((uma.match(/<circle/g) ?? []).length > 20);
});
