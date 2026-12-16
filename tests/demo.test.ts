import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { experimentoDeJson, relatorioCultivo } from "../src/cultivo.ts";
import { EXPERIMENTO_DEMO, relatorioDemo } from "../src/demo.ts";
import { gerarGrafico } from "../src/grafico.ts";

test("demo determinística com valores conferidos", () => {
  const relatorio = relatorioDemo();
  assert.equal(relatorio, relatorioDemo());
  assert.match(relatorio, /"Jardim em placas" · referência 2026-12-16/);
  assert.match(relatorio, /\[P-01\] Sol de chlorella \(Chlorella vulgaris\) — cobertura 59,1% · biomassa 154 mg/);
  assert.match(relatorio, /\[P-02\] Pão que vira desenho .* cobertura 35,9%/);
  assert.match(relatorio, /\[P-03\] Véu de kombucha .* cobertura 54,1% .* risco 21% \(moderado\)/);
  assert.match(relatorio, /\[P-04\] Tapete de musgo .* cobertura 21,0%/);
  assert.match(relatorio, /\[P-05\] Rede de shimeji .* cobertura 40,8%/);
  assert.match(relatorio, /resumo: 5 placa\(s\) · cobertura média 42,2% · biomassa total 850 mg/);
  assert.match(relatorio, /ética\/biossegurança: nenhum problema/);
  assert.match(relatorio, /não substitui protocolo laboratorial/);
});

test("exemplo/cultivo-demo.json é o experimento da demo", () => {
  const bruto = JSON.parse(
    readFileSync(new URL("../exemplo/cultivo-demo.json", import.meta.url), "utf-8"),
  );
  const experimento = experimentoDeJson(bruto);
  assert.equal(experimento.titulo, EXPERIMENTO_DEMO.titulo);
  assert.equal(experimento.placas.length, 5);
  assert.equal(relatorioCultivo(experimento), relatorioCultivo(EXPERIMENTO_DEMO));
});

test("gráfico determinístico das curvas de crescimento", () => {
  const svg = gerarGrafico();
  assert.equal(svg, gerarGrafico());
  assert.match(svg, /^<svg /);
  assert.match(svg, /Curvas de crescimento de “Jardim em placas”/);
  assert.equal((svg.match(/<polyline/g) ?? []).length, 5);
  assert.match(svg, /P-01 Sol de chlorella/);
  assert.match(svg, /59,1% em 9 dias/);
  assert.match(svg, /dias de cultivo/);
});
