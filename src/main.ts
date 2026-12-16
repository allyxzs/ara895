// main.ts — CLI do ARA 895 Bioarte.
//
//   bin/ara895 demo                   demonstração determinística
//   bin/ara895 cultivo [arq.json]     simula o cultivo das placas
//   bin/ara895 placa [arq.json] [saida.svg]  bandeja de Petri em SVG
//   bin/ara895 etica [arq.json]       ética e biossegurança básica
//   bin/ara895 organismos             lista segura BSL-1
//   bin/ara895 grafico [arquivo]      curvas de crescimento em SVG
//   bin/ara895 serve [--porta N]      laboratório em http://127.0.0.1:8950
//   bin/ara895 --help / --version
//
// Sem arquivo, cultivo/placa/etica usam o experimento fictício da demo.
// Tudo local: nenhum byte sai desta máquina.

import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import {
  ORGANISMOS,
  bandejaSvg,
  experimentoDeJson,
  relatorioCultivo,
  relatorioEtica,
  simularExperimento,
} from "./cultivo.ts";
import type { Experimento } from "./cultivo.ts";
import { EXPERIMENTO_DEMO, relatorioDemo } from "./demo.ts";
import { gerarGrafico } from "./grafico.ts";
import { servir, PORTA_PADRAO } from "./servidor.ts";

export const VERSAO = "1.0.0";

const AJUDA = `ARA 895 · Bioarte ${VERSAO}
A placa floresce, a arte respira.

Cultivo simulado de arte viva 100% local (TypeScript no Node 22+, zero
dependências): placas de Petri com organismos seguros BSL-1 (levedura,
chlorella, SCOBY de kombucha, musgo, micélio culinário), crescimento
logístico por luz, nutrientes e temperatura, cobertura, biomassa,
risco de contaminação, placa em SVG e ética/biossegurança básica.
Simulação educacional: não substitui protocolo laboratorial.

Uso:
  ./bin/ara895 demo                 demonstração "Jardim em placas"
  ./bin/ara895 serve                laboratório em http://127.0.0.1:${PORTA_PADRAO}/
  ./bin/ara895 serve --porta 8950
  ./bin/ara895 cultivo              simula as placas da demo
  ./bin/ara895 cultivo arq.json     simula o seu experimento
  ./bin/ara895 placa                bandeja de Petri da demo em SVG
  ./bin/ara895 placa arq.json saida.svg
  ./bin/ara895 etica [arq.json]     ética e biossegurança (erro = saída 1)
  ./bin/ara895 organismos           a lista segura BSL-1
  ./bin/ara895 grafico              curvas de crescimento em SVG
  ./bin/ara895 grafico arq.svg      grava o gráfico em arq.svg
  ./bin/ara895 help                 esta ajuda

Sem arquivo, cultivo/placa/etica usam a demo.
Formato do experimento: veja exemplo/cultivo-demo.json.
`;

function carregarExperimento(args: string[]): Experimento {
  const arquivo = args.find((a) => !a.startsWith("--") && a.endsWith(".json"));
  if (!arquivo) return EXPERIMENTO_DEMO;
  return experimentoDeJson(JSON.parse(readFileSync(arquivo, "utf-8")));
}

export function executar(argv: string[]): number {
  const [comando, ...args] = argv;
  try {
    switch (comando) {
      case undefined:
      case "help":
      case "--help":
      case "-h":
        console.log(AJUDA);
        return 0;
      case "--version":
      case "versao":
        console.log(`ara895-bioarte ${VERSAO}`);
        return 0;
      case "demo":
        process.stdout.write(relatorioDemo());
        return 0;
      case "cultivo":
        process.stdout.write(relatorioCultivo(carregarExperimento(args)));
        return 0;
      case "placa": {
        const experimento = carregarExperimento(args);
        const svg = bandejaSvg(experimento, simularExperimento(experimento));
        const destino = args.find((a) => a.endsWith(".svg"));
        if (destino) {
          writeFileSync(destino, svg);
          console.log(`bandeja de placas gravada em ${destino}`);
        } else {
          process.stdout.write(svg);
        }
        return 0;
      }
      case "etica": {
        const { texto, temErro } = relatorioEtica(carregarExperimento(args));
        process.stdout.write(texto);
        return temErro ? 1 : 0;
      }
      case "organismos": {
        console.log("Lista segura BSL-1 do ARA 895 (fechada — fora dela, erro):\n");
        for (const o of Object.values(ORGANISMOS)) {
          console.log(
            `  ${o.id.padEnd(10)} ${o.nome} (${o.cientifico})\n` +
            `             ótimo ${o.tempOtimaC}°C · dependência de luz ${(o.dependenciaLuz * 100).toFixed(0)}% · meio: ${o.meioSugerido}\n` +
            `             ${o.nota}`,
          );
        }
        return 0;
      }
      case "grafico": {
        const destino = args.find((a) => !a.startsWith("--"));
        if (destino) {
          writeFileSync(destino, gerarGrafico());
          console.log(`gráfico gravado em ${destino}`);
        } else {
          process.stdout.write(gerarGrafico());
        }
        return 0;
      }
      case "serve":
      case "servir": {
        const i = args.indexOf("--porta");
        const porta = i >= 0 ? Number(args[i + 1]) : PORTA_PADRAO;
        if (!Number.isInteger(porta) || porta < 1 || porta > 65535) {
          console.error("erro: porta inválida");
          return 2;
        }
        servir(porta);
        return 0;
      }
      default:
        console.error(`comando desconhecido: ${comando}\n\n${AJUDA}`);
        return 2;
    }
  } catch (erro) {
    console.error(`erro: ${(erro as Error).message}`);
    return 1;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exitCode = executar(process.argv.slice(2));
}
