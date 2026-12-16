// demo.ts — experimento fictício determinístico da demonstração.
// "Jardim em placas": cinco placas, uma por organismo da lista segura,
// mesmos valores em qualquer máquina. Data de referência fixa.

import { relatorioCultivo } from "./cultivo.ts";
import type { Experimento } from "./cultivo.ts";

export const EXPERIMENTO_DEMO: Experimento = {
  titulo: "Jardim em placas",
  dataReferencia: "2026-12-16",
  origemOrganismo: "comercial-bsl1",
  destinoFinal: "autoclave",
  placas: [
    {
      id: "P-01", rotulo: "Sol de chlorella", organismo: "chlorella",
      luzHoras: 14, intensidadeLux: 6000, nutrientesPct: 70,
      temperaturaC: 25, dias: 9, inoculoPct: 3, tampa: "selada", manipulacoes: 1,
      meio: "meio mineral em ágar",
    },
    {
      id: "P-02", rotulo: "Pão que vira desenho", organismo: "levedura",
      luzHoras: 2, intensidadeLux: 800, nutrientesPct: 80,
      temperaturaC: 28, dias: 5, inoculoPct: 2, tampa: "selada", manipulacoes: 2,
      meio: "ágar com açúcar e malte",
    },
    {
      id: "P-03", rotulo: "Véu de kombucha", organismo: "scoby",
      luzHoras: 8, intensidadeLux: 1500, nutrientesPct: 65,
      temperaturaC: 26, dias: 12, inoculoPct: 8, tampa: "semiaberta", manipulacoes: 1,
      meio: "chá adoçado",
    },
    {
      id: "P-04", rotulo: "Tapete de musgo", organismo: "musgo",
      luzHoras: 12, intensidadeLux: 3500, nutrientesPct: 35,
      temperaturaC: 20, dias: 14, inoculoPct: 5, tampa: "selada", manipulacoes: 0,
      meio: "papel filtro úmido",
    },
    {
      id: "P-05", rotulo: "Rede de shimeji", organismo: "micelio",
      luzHoras: 1, intensidadeLux: 300, nutrientesPct: 75,
      temperaturaC: 24, dias: 8, inoculoPct: 4, tampa: "selada", manipulacoes: 1,
      meio: "ágar batata-dextrose",
    },
  ],
};

export function relatorioDemo(): string {
  return (
    relatorioCultivo(EXPERIMENTO_DEMO) +
    "\nsimulação educacional de bioarte: não substitui protocolo laboratorial; só organismos BSL-1 e nada de liberação ambiental.\n"
  );
}
