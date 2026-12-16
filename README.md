<p align="center">
  <img src="assets/demo.gif" width="820" alt="Colônias crescendo nas placas de Petri da incubadora do ARA 895, dia após dia, com o caderno de bancada ao lado">
</p>

<p align="center">
  <img src="assets/logo.svg" width="160" alt="Placa de Petri com colônias verdes e douradas sob uma luminária de cultivo">
</p>

<h1 align="center">ARA 895 — Bioarte</h1>

<p align="center"><em>A placa floresce, a arte respira.</em></p>

O **Bioarte** é um laboratório de arte viva **100% na sua máquina**:
cultivo **simulado** de organismos seguros (BSL-1) em placas de Petri,
com crescimento por **luz, nutrientes e temperatura**, cobertura da
placa, biomassa, fase, cor da colônia, risco de contaminação, placa em
**SVG** com colônias desenhadas e checagem de **ética/biossegurança**
básica. TypeScript no Node 22+ (type stripping nativo), zero
dependências, sem nuvem, sem conta, sem telemetria.

É o agente **895** da família ARA, na leva **8xx Criação & Mídia**.

> **Ressalva honesta:** isto é uma **simulação** educacional e
> artística. Não substitui protocolo laboratorial nem avaliação de
> biossegurança de verdade. Só entram organismos **BSL-1** da lista
> fechada abaixo, placa sempre selada, descarte declarado — e cultura
> de laboratório **nunca** é liberada no ambiente, no ralo ou no lixo
> comum.

## O jardim de demonstração

`./bin/ara895 demo` cultiva o **"Jardim em placas"**, experimento
fictício de cinco placas (uma por organismo da lista), referência fixa
2026-12-16. Valores conferidos, sempre os mesmos em qualquer máquina:

| Placa | Obra | Organismo | Cobertura | Biomassa | Fase | Risco |
|---|---|---|---|---|---|---|
| P-01 | Sol de chlorella | *Chlorella vulgaris* | 59,1% | 154 mg | desaceleração | 10% (baixo) |
| P-02 | Pão que vira desenho | *Saccharomyces cerevisiae* | 35,9% | 151 mg | exponencial | 12% (baixo) |
| P-03 | Véu de kombucha | SCOBY | 54,1% | 352 mg | desaceleração | 21% (moderado) |
| P-04 | Tapete de musgo | *Bryophyta* spp. | 21,0% | 38 mg | exponencial | 9% (baixo) |
| P-05 | Rede de shimeji | *Pleurotus ostreatus* | 40,8% | 155 mg | exponencial | 10% (baixo) |

Cobertura média de **42,2%**, biomassa total de **850 mg** e ética
limpa. A saída real e completa da demo:

```text
ARA 895 — Bioarte · laboratório de placas
"Jardim em placas" · referência 2026-12-16 · origem comercial-bsl1 · destino autoclave

[P-01] Sol de chlorella (Chlorella vulgaris) — cobertura 59,1% · biomassa 154 mg · fase desaceleração · risco 10% (baixo)
    luz 14h × 6000 lux (dose 84000 lux·h, fator 0.91) · nutrientes 70% (fator 0.88) · 25°C (fator 1.00, ótimo 25°C)
    taxa r=0.439/dia · capacidade 93,3% · inóculo 3,0% · 9 dia(s) · cor #80b980 (intensidade 63%) · 50% da capacidade em ~7,7 dias
[P-02] Pão que vira desenho (Saccharomyces cerevisiae) — cobertura 35,9% · biomassa 151 mg · fase exponencial · risco 12% (baixo)
    luz 2h × 800 lux (dose 1600 lux·h, fator 0.89) · nutrientes 80% (fator 0.89) · 28°C (fator 1.00, ótimo 28°C)
    taxa r=0.670/dia · capacidade 93,8% · inóculo 2,0% · 5 dia(s) · cor #e8cf9e (intensidade 38%) · 50% da capacidade em ~5,7 dias
[P-03] Véu de kombucha (cultura simbiótica de kombucha) — cobertura 54,1% · biomassa 352 mg · fase desaceleração · risco 21% (moderado)
    luz 8h × 1500 lux (dose 12000 lux·h, fator 0.81) · nutrientes 65% (fator 0.87) · 26°C (fator 1.00, ótimo 26°C)
    taxa r=0.225/dia · capacidade 92,9% · inóculo 8,0% · 12 dia(s) · cor #daa985 (intensidade 58%) · 50% da capacidade em ~10,5 dias
[P-04] Tapete de musgo (Bryophyta spp.) — cobertura 21,0% · biomassa 38 mg · fase exponencial · risco 9% (baixo)
    luz 12h × 3500 lux (dose 42000 lux·h, fator 0.84) · nutrientes 35% (fator 0.78) · 20°C (fator 1.00, ótimo 20°C)
    taxa r=0.117/dia · capacidade 89,6% · inóculo 5,0% · 14 dia(s) · cor #d2d5b3 (intensidade 23%) · 50% da capacidade em ~24,1 dias
[P-05] Rede de shimeji (Pleurotus ostreatus (shimeji)) — cobertura 40,8% · biomassa 155 mg · fase exponencial · risco 10% (baixo)
    luz 1h × 300 lux (dose 300 lux·h, fator 0.90) · nutrientes 75% (fator 0.88) · 24°C (fator 1.00, ótimo 24°C)
    taxa r=0.356/dia · capacidade 93,5% · inóculo 4,0% · 8 dia(s) · cor #eadec1 (intensidade 44%) · 50% da capacidade em ~8,7 dias

resumo: 5 placa(s) · cobertura média 42,2% · biomassa total 850 mg · mais coberta: P-01 Sol de chlorella · risco máximo 21%
ética/biossegurança: nenhum problema — lista BSL-1, descarte declarado, sem liberação ambiental

simulação educacional de bioarte: não substitui protocolo laboratorial; só organismos BSL-1 e nada de liberação ambiental.
```

<p align="center">
  <img src="assets/print.png" width="820" alt="Laboratório do ARA 895: incubadora de vidro com cinco placas de Petri coloridas, cartaz de biossegurança e caderno de bancada em prancheta">
</p>

<p align="center">
  <img src="assets/grafico.svg" width="820" alt="Curvas de crescimento das cinco placas da demo, geradas pelo próprio código">
</p>

## O modelo de crescimento

Cada placa segue uma curva **logística** de cobertura,
`K / (1 + ((K − C0)/C0) · e^(−r·t))`, em que a taxa `r` é a taxa
máxima do organismo modulada por três fatores entre 0 e 1:

- **Luz** — dose diária em lux·h com saturação (`dose / (dose + 8000)`)
  pesada pela dependência do organismo: chlorella e musgo precisam de
  luz; levedura e micélio vivem na penumbra e são levemente inibidos
  por luz forte.
- **Nutrientes** — saturação do meio (`n / (n + 10)`), que também
  limita a capacidade final `K` da placa.
- **Temperatura** — ótimo gaussiano em torno da temperatura ideal de
  cada organismo; longe dela, a taxa desaba.

Daí saem cobertura, biomassa, fase (latência, exponencial,
desaceleração, platô ou dormente), intensidade/cor da colônia, tempo
para 50%/90% da capacidade e um **risco heurístico de contaminação**
(tampa, manipulações, calor, meio rico demais e tempo de exposição).

## A lista segura (fechada)

| Id | Organismo | Ótimo | Dependência de luz | Meio sugerido |
|---|---|---|---|---|
| `levedura` | Levedura de pão (*S. cerevisiae*) | 28 °C | 10% | ágar com açúcar e malte |
| `chlorella` | Chlorella (*C. vulgaris*) | 25 °C | 100% | meio mineral em ágar |
| `scoby` | SCOBY de kombucha | 26 °C | 25% | chá adoçado |
| `musgo` | Musgo de jardim (*Bryophyta* spp.) | 20 °C | 90% | papel filtro úmido |
| `micelio` | Micélio culinário (*P. ostreatus*) | 24 °C | 10% | ágar batata-dextrose |

Organismo fora dessa lista é **erro** — de propósito. A checagem de
ética também reprova liberação ambiental e origem desconhecida, e
avisa sobre descarte indefinido, placa aberta, temperatura de corpo
humano e risco alto de contaminação.

## Como rodar

Pré-requisito: Node 22.18+ (TypeScript com type stripping nativo, nada
para baixar).

```sh
./bin/ara895 demo                              # o jardim de demonstração
./bin/ara895 serve                             # laboratório em http://127.0.0.1:8950
./bin/ara895 cultivo                           # simula as placas da demo
./bin/ara895 cultivo meu-experimento.json      # simula o seu experimento
./bin/ara895 placa > bandeja.svg               # placas de Petri em SVG
./bin/ara895 placa meu-experimento.json bandeja.svg
./bin/ara895 etica meu-experimento.json        # ética/biossegurança (erro = saída 1)
./bin/ara895 organismos                        # a lista segura BSL-1
./bin/ara895 grafico                           # curvas de crescimento em SVG
./bin/ara895 --help                            # ajuda completa
```

Sem arquivo, `cultivo`/`placa`/`etica` usam a demo. O formato do
experimento está em
[`exemplo/cultivo-demo.json`](exemplo/cultivo-demo.json): título, data
de referência, origem do organismo, destino final e as placas — cada
uma com organismo da lista, `luzHoras`, `intensidadeLux`,
`nutrientesPct`, `temperaturaC`, `dias`, `inoculoPct`, `tampa`
(`selada`, `semiaberta`, `aberta`) e `manipulacoes`. As colônias da
placa SVG são determinísticas (PRNG semeado pelos parâmetros): a mesma
placa desenha igual em qualquer máquina.

## O laboratório web

`./bin/ara895 serve` abre o laboratório em `http://127.0.0.1:8950` (só
localhost): parede de azulejos verde-menta, placa de esmalte, cartaz
de biossegurança, **incubadora de vidro** com prateleiras, luminária
de cultivo e as cinco **placas de Petri** de vidro com etiquetas
manuscritas, e o **caderno de bancada** em prancheta de madeira.
Clique numa placa e ajuste os sliders — luz por dia, intensidade da
luminária, nutrientes, temperatura e dias — e cada ajuste recalcula
pela API local: as colônias crescem (ou murcham) na placa, a luminária
brilha conforme os lux e o carimbo de ética confere a bancada.

### API (local)

| Rota | Resposta |
|---|---|
| `GET /api/health` | `{"ok":true,"agente":"ara895","porta":8950}` |
| `GET /api/demo` | experimento, resultados, resumo e ética da demo |
| `GET /api/organismos` | a lista segura BSL-1 |
| `GET /api/placa.svg` | bandeja de placas da demo em SVG |
| `GET /api/grafico.svg` | curvas de crescimento da demo em SVG |
| `POST /api/cultivo` | simula um experimento JSON enviado no corpo |

## Testes

```sh
make test    # node --test tests/*.test.ts (22 testes)
make check   # testes + gráfico byte a byte + demo
```

Os testes cobrem o núcleo (saturações de luz/nutrientes, chlorella no
escuro × levedura no escuro, ótimo de temperatura, logística, cor,
risco de contaminação, organismo fora da lista, faixas do JSON, ética
e placa SVG determinística), a demo/gráfico determinísticos, a CLI
(inclusive a reprovação de liberação ambiental) e o servidor (página,
health, demo, organismos, SVGs e `POST /api/cultivo`).

## Privacidade

Local e privado por construção: nenhum byte sai da máquina, o servidor
escuta só em `127.0.0.1`, não há log de acesso, as respostas levam
`Cache-Control: no-store` e a página não carrega CDN nem fonte externa.

## Licença

MIT — Copyright (c) 2026 allyxzs. Veja [LICENSE](LICENSE).
