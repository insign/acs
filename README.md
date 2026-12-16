# ACS — Agent Coding Score

Ranking interativo de modelos.

- Site: https://acs.helio.me
- Preview: https://acs-1yn.pages.dev
- Dados: `acs-data.json` (editar para atualizar; `index.html` carrega via `fetch`)
- Deploy: Cloudflare Pages (Git-connected, `insign/acs`, branch `main`, sem build)

Desenvolvimento local (fetch exige http, não `file://`):

```bash
python3 -m http.server
# http://localhost:8000/
```

## ACS v1.8 (10/12/2026)

- 45% FrontierCode 2.0, 25% confiabilidade, 20% HLE-Diamond, 10% Terminal-Bench (4.1 preferencial, 4.0 fallback). GDPval histórico fora da fórmula.
- Eficiência: ACS/US$, ME, elasticidade, Sweet Spot (95%), Pareto e ACS por milhão de tokens. Custos FC e AA Index separados. Custo por aprovação só com taxa binária verificada.
- Atualização parcial de 43 configurações, 15 medições de tokens mantidas no ranking ativo e 7 novas configurações (incluindo Muse Ember 1.1 Max); proveniência em `acs-data.json`.

- Curadoria: GPT-6 Astra, GPT-6.1 Sol, Claude Fable 5.1, Gemini 4 Carbon, Gemini 4 Argon, Inkling e Inkling Small retirados do ranking ativo. Versões recentes preservadas. Pareto recalculado sobre os 42 modelos e 100 configurações restantes.

## Personality v1.0 e Faithfulness (15/12/2026)

São métricas independentes do ACS: não alteram sua fórmula, notas ou pesos. A implementação de referência, incluindo os pesos dos 30 traços, está em [personality.js](personality.js).

### Fórmula

Cada um dos oito grupos personalizados do PersonalityBench é uma média aritmética dos percentis dos seus traços, ponderada pelos pesos internos (soma = 1). Para Slop e Sycophantic, aplica-se `101 - percentil` uma única vez. Os índices agregados oficiais da AA são preservados separadamente; não substituem os traços.

Faithfulness = 0,50 × MLCR-AA + 0,30 × Harvey LAB-AA v1.1 + 0,20 × AA-LCR v1.1. Usam-se taxas originais de 0 a 100; Harvey usa a taxa de aprovação conjunta com filtro de alucinações. Trata-se de um proxy documental, não de uma medida pura de factualidade.

| Grupo | Peso |
|---|---:|
| Faithfulness | 20% |
| Expressiveness | 20% |
| Transparency | 16% |
| Informativeness | 12% |
| Organization | 12% |
| Anti-Slop | 8% |
| Warmth | 6% |
| Imagination | 4% |
| Conviction | 2% |

Sejam A a média aritmética ponderada dos nove grupos, G = exp(Σ wᵢ ln xᵢ) a média geométrica ponderada (G = 0 quando algum grupo é zero). Personality = 0,8 A + 0,2 G. Balance = max(0, 100 − 2 × desvio padrão populacional ponderado), disponível apenas como diagnóstico.

Ausências: um grupo incompleto é nulo; Faithfulness exige os três benchmarks; Personality exige os 30 traços e os três benchmarks. Zero publicado não equivale a ausência. Não se redistribuem pesos nem se copiam dados de outro esforço, versão ou configuração. A seleção de esforço no Phaseo mostra apenas o melhor resultado de cada modelo por índice; os demais esforços não são inferidos.

### Dados e cobertura

Em 15/12/2026, o catálogo tem 47 modelos e 113 configurações. Importação parcial: Harvey 35, MLCR 79, LCR 59, Faithfulness completo 17; 201 valores de índices oficiais PersonalityBench em 34 configurações, 14 com todos os oito índices. Os índices são do espelho Phaseo (08/12/2026), com fonte por célula. Os 30 percentis individuais ainda não foram extraídos; portanto nenhum Personality completo foi calculado. A interface mantém esses resultados ausentes como nulos. Consulte os metadados `personality` e a proveniência em `acs-data.json`.

Fontes: [PersonalityBench](https://artificialanalysis.ai/evaluations/aa-personalitybench/traits), [Harvey LAB-AA](https://artificialanalysis.ai/evaluations/harvey-lab-aa), [Phaseo](https://phaseo.app/benchmarks/aa-personalitybench-transparency).

Teste de regressão: `node personality.test.js`.

### Coleta complementar e scores provisórios (15/12/2026)

O seletor Personality oferece também `personality_aa_provisional` (8 índices oficiais AA + Faithfulness completo, pesos originais dos grupos, combinação 80/20) e `personality_aa_communication` (8 índices AA, sem Faithfulness, com os pesos fixos divididos por 0,8). Ambos exigem todos os oito índices, com Slop invertido; não substituem o Personality v1.0 dos 30 traços. Cobertura: 205 índices em 35 configurações, 14 com os oito; 7 com score provisório completo e 17 com Faithfulness. O espelho [Priors](https://www.mypriors.com/benchmarks/aa-personality-expressiveness) fornece ainda 240 valores Elo arredondados de 8 configurações, expostos nas colunas `pt_elo_*`. Não são percentis e não foram utilizados para calcular os grupos personalizados. A população completa de Elo/percentis da AA continua necessária para a fórmula definitiva.
