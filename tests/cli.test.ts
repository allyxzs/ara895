import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";

const RAIZ = new URL("..", import.meta.url).pathname;

function rodar(...args: string[]): string {
  return execFileSync("./bin/ara895", args, { cwd: RAIZ, encoding: "utf-8" });
}

test("CLI: versão, demo, cultivo, placa, ética, organismos e ajuda", () => {
  assert.match(rodar("--version"), /ara895-bioarte 1\.0\.0/);
  assert.match(rodar("demo"), /cobertura média 42,2%/);
  assert.match(rodar("cultivo", "exemplo/cultivo-demo.json"), /\[P-01\] Sol de chlorella/);
  assert.match(rodar("placa", "exemplo/cultivo-demo.json"), /^<svg /);
  assert.match(rodar("etica", "exemplo/cultivo-demo.json"), /veredito: aprovado/);
  assert.match(rodar("organismos"), /chlorella\s+Chlorella/);
  assert.match(rodar("grafico"), /Curvas de crescimento/);
  assert.match(rodar("--help"), /laboratório em http:\/\/127\.0\.0\.1:8950/);
});

test("CLI: ética reprova liberação ambiental com saída 1", () => {
  const pasta = mkdtempSync(join(tmpdir(), "ara895-"));
  const arquivo = join(pasta, "ruim.json");
  writeFileSync(arquivo, JSON.stringify({
    titulo: "Ideia ruim",
    destinoFinal: "liberacao-ambiente",
    placas: [{ organismo: "musgo" }],
  }));
  const resultado = spawnSync("./bin/ara895", ["etica", arquivo], {
    cwd: RAIZ, encoding: "utf-8",
  });
  assert.equal(resultado.status, 1);
  assert.match(resultado.stdout, /erro: liberação no ambiente é proibida/);
});

test("CLI: comando desconhecido sai com código 2", () => {
  const resultado = spawnSync("./bin/ara895", ["fotossintese"], {
    cwd: RAIZ, encoding: "utf-8",
  });
  assert.equal(resultado.status, 2);
  assert.match(resultado.stderr, /comando desconhecido/);
});
