// servidor.ts — HTTP local do ARA 895, só em 127.0.0.1:8950.
// Sem log de acesso, Cache-Control: no-store, sem rede externa.

import { createServer } from "node:http";
import type { IncomingMessage, Server, ServerResponse } from "node:http";
import {
  ORGANISMOS,
  avaliarEtica,
  bandejaSvg,
  experimentoDeJson,
  resumir,
  simularExperimento,
} from "./cultivo.ts";
import type { Experimento } from "./cultivo.ts";
import { EXPERIMENTO_DEMO } from "./demo.ts";
import { gerarGrafico } from "./grafico.ts";
import { PAGINA_HTML } from "./pagina.ts";

export const PORTA_PADRAO = 8950;
const LIMITE_CORPO = 512 * 1024;

function responderJson(res: ServerResponse, status: number, dados: unknown): void {
  const corpo = JSON.stringify(dados);
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "content-length": Buffer.byteLength(corpo),
    "cache-control": "no-store",
    "x-content-type-options": "nosniff",
  });
  res.end(corpo);
}

function responderTexto(res: ServerResponse, status: number, texto: string, tipo = "text/plain"): void {
  res.writeHead(status, {
    "content-type": `${tipo}; charset=utf-8`,
    "content-length": Buffer.byteLength(texto),
    "cache-control": "no-store",
    "x-content-type-options": "nosniff",
  });
  res.end(texto);
}

async function lerJson(req: IncomingMessage): Promise<unknown> {
  const pedacos: Buffer[] = [];
  let total = 0;
  for await (const pedaco of req) {
    const buffer = pedaco as Buffer;
    total += buffer.length;
    if (total > LIMITE_CORPO) throw new Error("corpo da requisição grande demais");
    pedacos.push(buffer);
  }
  return JSON.parse(Buffer.concat(pedacos).toString("utf-8"));
}

function pacote(experimento: Experimento): unknown {
  const resultados = simularExperimento(experimento);
  return {
    experimento,
    resultados,
    resumo: resumir(resultados),
    etica: avaliarEtica(experimento, resultados),
  };
}

export function criarServidor(): Server {
  return createServer((req, res) => {
    void tratar(req, res).catch((erro: Error) => {
      responderJson(res, 400, { ok: false, erro: erro.message });
    });
  });
}

async function tratar(req: IncomingMessage, res: ServerResponse): Promise<void> {
  const url = new URL(req.url ?? "/", "http://127.0.0.1");
  const caminho = url.pathname;

  if (caminho === "/" && req.method === "GET") {
    res.writeHead(200, {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "no-store",
      "x-content-type-options": "nosniff",
      "x-frame-options": "DENY",
      "referrer-policy": "no-referrer",
      "content-security-policy":
        "default-src 'self'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; base-uri 'none'; form-action 'self'",
    });
    res.end(PAGINA_HTML);
    return;
  }
  if (caminho === "/api/health" && req.method === "GET") {
    responderJson(res, 200, { ok: true, agente: "ara895", porta: PORTA_PADRAO });
    return;
  }
  if (caminho === "/api/demo" && req.method === "GET") {
    responderJson(res, 200, pacote(EXPERIMENTO_DEMO));
    return;
  }
  if (caminho === "/api/organismos" && req.method === "GET") {
    responderJson(res, 200, { organismos: Object.values(ORGANISMOS) });
    return;
  }
  if (caminho === "/api/placa.svg" && req.method === "GET") {
    responderTexto(
      res, 200,
      bandejaSvg(EXPERIMENTO_DEMO, simularExperimento(EXPERIMENTO_DEMO)),
      "image/svg+xml",
    );
    return;
  }
  if (caminho === "/api/grafico.svg" && req.method === "GET") {
    responderTexto(res, 200, gerarGrafico(), "image/svg+xml");
    return;
  }
  if (caminho === "/api/cultivo" && req.method === "POST") {
    const experimento = experimentoDeJson(await lerJson(req));
    responderJson(res, 200, pacote(experimento));
    return;
  }
  responderJson(res, 404, { ok: false, erro: "rota não encontrada neste laboratório" });
}

export function servir(porta: number = PORTA_PADRAO): Server {
  const servidor = criarServidor();
  servidor.listen(porta, "127.0.0.1", () => {
    console.log(
      `ARA 895 — laboratório de bioarte aberto em http://127.0.0.1:${porta} (só nesta máquina; Ctrl+C fecha a incubadora)`,
    );
  });
  return servidor;
}
