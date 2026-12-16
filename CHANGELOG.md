# Changelog

## 1.0.0 — 2026-12-16

- Primeira versão do ARA 895 — Bioarte (família 8xx Criação & Mídia).
- Núcleo TypeScript zero dependências: lista fechada de organismos
  seguros BSL-1 (levedura, chlorella, SCOBY de kombucha, musgo e
  micélio culinário), crescimento logístico com saturação de luz e
  nutrientes e ótimo gaussiano de temperatura, cobertura, biomassa,
  fase, intensidade de cor, risco heurístico de contaminação, placa
  de Petri em SVG com colônias determinísticas e validação de
  ética/biossegurança (descarte declarado, sem liberação ambiental).
- CLI: `demo`, `cultivo`, `placa`, `etica`, `organismos`, `grafico`,
  `serve`.
- Interface web em laboratório de bioarte (127.0.0.1:8950): incubadora
  de vidro com prateleiras e placas de Petri coloridas, luminária de
  cultivo e caderno de bancada em prancheta cujos sliders (luz,
  nutrientes, temperatura, dias) recalculam pela API local.
