// grafico.ts — SVG determinístico do ARA 895: curvas de crescimento
// (cobertura % × dias) das cinco placas da demo, desenhadas pelo
// próprio código. O CI confere byte a byte contra assets/grafico.svg.

import { EXPERIMENTO_DEMO } from "./demo.ts";
import { escaparSvg, simularExperimento } from "./cultivo.ts";

export function gerarGrafico(): string {
  const resultados = simularExperimento(EXPERIMENTO_DEMO);
  const largura = 820;
  const altura = 460;
  const margemE = 64;
  const margemD = 210; // espaço da legenda
  const topo = 104;
  const base = 392;
  const utilX = largura - margemE - margemD;
  const utilY = base - topo;
  const diaMax = Math.max(...resultados.map((r) => r.placa.dias));
  const x = (dia: number) => margemE + (dia / diaMax) * utilX;
  const y = (cobertura: number) => base - (cobertura / 100) * utilY;

  const grades: string[] = [];
  for (const c of [0, 25, 50, 75, 100]) {
    grades.push(
      `  <line x1="${margemE}" y1="${y(c).toFixed(1)}" x2="${margemE + utilX}" y2="${y(c).toFixed(1)}" stroke="#d8cfb4" stroke-width="1"/>`,
      `  <text x="${margemE - 8}" y="${(y(c) + 4).toFixed(1)}" text-anchor="end" font-family="monospace" font-size="11" fill="#6b6250">${c}%</text>`,
    );
  }
  for (let dia = 0; dia <= diaMax; dia += 2) {
    grades.push(
      `  <line x1="${x(dia).toFixed(1)}" y1="${base}" x2="${x(dia).toFixed(1)}" y2="${base + 6}" stroke="#6b6250" stroke-width="1.5"/>`,
      `  <text x="${x(dia).toFixed(1)}" y="${base + 22}" text-anchor="middle" font-family="monospace" font-size="11" fill="#6b6250">${dia}</text>`,
    );
  }

  const curvas = resultados.map((r) => {
    const pontos = r.serie
      .map((p) => `${x(p.dia).toFixed(1)},${y(p.coberturaPct).toFixed(1)}`)
      .join(" ");
    const ultimo = r.serie[r.serie.length - 1];
    return [
      `  <polyline points="${pontos}" fill="none" stroke="${r.organismo.cor}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>`,
      `  <circle cx="${x(ultimo.dia).toFixed(1)}" cy="${y(ultimo.coberturaPct).toFixed(1)}" r="4.5" fill="${r.organismo.cor}" stroke="#fffdf2" stroke-width="1.5"/>`,
    ].join("\n");
  });

  const legenda = resultados.map((r, i) => {
    const ly = topo + 8 + i * 52;
    return [
      `  <circle cx="${largura - margemD + 34}" cy="${ly}" r="13" fill="${r.corHex}" stroke="${r.organismo.cor}" stroke-width="2.5"/>`,
      `  <text x="${largura - margemD + 56}" y="${ly - 2}" font-family="Georgia, serif" font-size="13.5" fill="#274e4a">${escaparSvg(r.placa.id)} ${escaparSvg(r.placa.rotulo)}</text>`,
      `  <text x="${largura - margemD + 56}" y="${ly + 15}" font-family="monospace" font-size="11" fill="#6b6250">${r.coberturaPct.toFixed(1).replace(".", ",")}% em ${r.placa.dias} dias</text>`,
    ].join("\n");
  });

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${largura}" height="${altura}" viewBox="0 0 ${largura} ${altura}" role="img" aria-label="Curvas de crescimento das placas da demonstração do ARA 895">
  <rect width="${largura}" height="${altura}" fill="#f7f2e2"/>
  <rect x="14" y="14" width="${largura - 28}" height="${altura - 28}" fill="none" stroke="#cbbf9d" stroke-width="2"/>
  <text x="40" y="52" font-family="Georgia, serif" font-size="27" font-weight="bold" fill="#274e4a">ARA 895 · Bioarte</text>
  <text x="40" y="80" font-family="Georgia, serif" font-size="15.5" fill="#6b6250">Curvas de crescimento de “${escaparSvg(EXPERIMENTO_DEMO.titulo)}” — cobertura da placa por dia</text>
${grades.join("\n")}
  <line x1="${margemE}" y1="${topo}" x2="${margemE}" y2="${base}" stroke="#6b6250" stroke-width="1.5"/>
  <line x1="${margemE}" y1="${base}" x2="${margemE + utilX}" y2="${base}" stroke="#6b6250" stroke-width="1.5"/>
${curvas.join("\n")}
${legenda.join("\n")}
  <text x="${(margemE + utilX / 2).toFixed(1)}" y="${base + 44}" text-anchor="middle" font-family="monospace" font-size="12" fill="#6b6250">dias de cultivo</text>
</svg>
`;
}
