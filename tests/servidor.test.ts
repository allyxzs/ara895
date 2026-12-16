import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";
import test from "node:test";
import { criarServidor } from "../src/servidor.ts";

async function comServidor(fn: (base: string) => Promise<void>): Promise<void> {
  const servidor = criarServidor();
  await new Promise<void>((resolve) => servidor.listen(0, "127.0.0.1", resolve));
  const porta = (servidor.address() as AddressInfo).port;
  try {
    await fn(`http://127.0.0.1:${porta}`);
  } finally {
    servidor.close();
  }
}

test("página é o laboratório de bioarte com incubadora e prancheta", async () => {
  await comServidor(async (base) => {
    const resposta = await fetch(base + "/");
    assert.equal(resposta.status, 200);
    const html = await resposta.text();
    for (const trecho of [
      "laboratório de placas", "Incubadora", "prateleira", "petri",
      "prancheta", "BIOSEGURANÇA", "BSL-1", "/api/cultivo", "luz-horas",
    ]) {
      assert.ok(html.includes(trecho), `página sem ${trecho}`);
    }
    assert.equal(resposta.headers.get("cache-control"), "no-store");
  });
});

test("health exato e demo JSON", async () => {
  await comServidor(async (base) => {
    const health = await (await fetch(base + "/api/health")).json();
    assert.deepEqual(health, { ok: true, agente: "ara895", porta: 8950 });
    const demo = (await (await fetch(base + "/api/demo")).json()) as {
      experimento: { titulo: string };
      resultados: { coberturaPct: number }[];
      resumo: { placas: number; biomassaTotalMg: number };
      etica: unknown[];
    };
    assert.equal(demo.experimento.titulo, "Jardim em placas");
    assert.equal(demo.resultados.length, 5);
    assert.ok(Math.abs(demo.resultados[0].coberturaPct - 59.1) < 0.1);
    assert.equal(demo.resumo.placas, 5);
    assert.equal(demo.resumo.biomassaTotalMg, 850);
    assert.deepEqual(demo.etica, []);
  });
});

test("organismos, placa.svg e grafico.svg", async () => {
  await comServidor(async (base) => {
    const dados = (await (await fetch(base + "/api/organismos")).json()) as {
      organismos: { id: string }[];
    };
    assert.equal(dados.organismos.length, 5);
    const placa = await (await fetch(base + "/api/placa.svg")).text();
    assert.match(placa, /^<svg /);
    assert.match(placa, /P-01 · Sol de chlorella/);
    const grafico = await (await fetch(base + "/api/grafico.svg")).text();
    assert.match(grafico, /Curvas de crescimento/);
  });
});

test("POST /api/cultivo recalcula com a luz e barra organismo fora da lista", async () => {
  await comServidor(async (base) => {
    const corpo = (luzHoras: number) => JSON.stringify({
      titulo: "Teste de luz",
      destinoFinal: "autoclave",
      placas: [{ organismo: "chlorella", luzHoras, intensidadeLux: 6000, dias: 9 }],
    });
    const escuro = (await (await fetch(base + "/api/cultivo", {
      method: "POST", headers: { "content-type": "application/json" }, body: corpo(0),
    })).json()) as { resultados: { coberturaPct: number }[] };
    const claro = (await (await fetch(base + "/api/cultivo", {
      method: "POST", headers: { "content-type": "application/json" }, body: corpo(14),
    })).json()) as { resultados: { coberturaPct: number }[]; etica: unknown[] };
    assert.ok(claro.resultados[0].coberturaPct > escuro.resultados[0].coberturaPct + 20);
    assert.deepEqual(claro.etica, []);

    const proibido = await fetch(base + "/api/cultivo", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ placas: [{ organismo: "antrax" }] }),
    });
    assert.equal(proibido.status, 400);
    const erro = (await proibido.json()) as { erro: string };
    assert.match(erro.erro, /lista segura BSL-1/);

    const naoAchou = await fetch(base + "/nada");
    assert.equal(naoAchou.status, 404);
  });
});
