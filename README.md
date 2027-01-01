# ACS — Agent Coding Score

Ranking interativo de modelos. [Revisão de 26/12/2026 e lacunas por configuração](AUDITORIA.md).

- Site: https://acs.helio.me
- Preview: https://acs-1yn.pages.dev
- Dados: `acs-data.json` (editar para atualizar; `index.html` carrega via `fetch`)
- Deploy: Cloudflare Pages (Git-connected, `insign/acs`, branch `main`, sem build)

Desenvolvimento local (fetch exige http, não `file://`):

```bash
python3 -m http.server
# http://localhost:8000/
```

## [Custom Score v1.0](https://acs.helio.me/#custom)

Em **Personalizar**, escolha um perfil e ajuste os pesos em tempo real. Os perfis de exemplo ficam em `acs-data.json` em `custom_score.presets`. São sugestões editáveis e não alteram o ACS, o Personality ou a classificação Frontier. **Salvar perfil** grava no navegador. **Copiar link** compartilha o modo e os pesos, sem o nome ou os filtros. O link usa os dados disponíveis ao abrir.

- **Programação** usa a média das métricas selecionadas com pesos relativos de 0 a 100. **Usar pesos ACS** recupera os pesos oficiais. O modo personalizado exige todas as métricas ativas, inclusive MLCR quando selecionado.
- **8 índices** usa a média dos percentis ponderada pelo valor absoluto dos pesos. Pesos negativos invertem o percentil com `101 − nota`. Para favorecer respostas com menos frases dispensáveis, dê peso negativo a **Texto supérfluo**.
- **30 traços** padroniza cada Elo pela média e desvio padrão da base local e combina os valores com pesos de −2 a +2. Converte a posição média em caso de empate em percentil local de 1 a 100. Exige ao menos duas configurações completas. A população é a deste repositório e pode ser bem menor que a do AA.

Clique no nome de um critério para ver o que ele avalia. As explicações dos [índices](https://artificialanalysis.ai/evaluations/aa-personalitybench/indexes) e [traços](https://artificialanalysis.ai/evaluations/aa-personalitybench/traits) levam à página correspondente da Artificial Analysis. A busca de traços aceita os nomes em português e inglês.

Nos índices e traços, pesos negativos favorecem notas menores e positivos favorecem notas maiores. O peso −2 tem o dobro da influência relativa de −1, assim como +2 em relação a +1. Peso zero ignora o critério. **Incluir sem nota** mostra as lacunas. A coluna **Δ pos.** mede a mudança frente ao ACS em programação ou ao Personality nos outros modos, considerando apenas configurações com ambas as notas. Os filtros preservam a população de referência e as posições globais.

### Comparação visual

Em **Tabela**, use **+** para fixar até três configurações por modo. Sem seleção, os gráficos acompanham os primeiros modelos distintos com nota na ordem exibida. **Automático** retoma esse comportamento. A seleção manual permanece ao filtrar ou ajustar os pesos e vale só para a sessão.

- **Radar** compara seis métricas de programação, oito índices de personalidade ou de três a oito traços ativos. Lacunas interrompem as linhas. Fora desse intervalo de traços, a tela mostra o mapa completo.
- **Mapa de calor** mostra todos os critérios do modo, inclusive os de peso zero. A cor acompanha o valor exibido. Os traços usam percentis locais de Elo, com posição média nos empates, sobre toda a base medida para cada traço. Esses percentis servem à visualização. O cálculo da nota personalizada continua usando os Elo padronizados.
- **↓** indica inversão (`101 − percentil`) para pesos negativos. Texto supérfluo e Bajulação aparecem invertidos também quando ignorados e voltam à direção original com peso positivo. Os pesos alteram a nota e o ranking, sem multiplicar a escala de cada eixo.

Execute `node custom-score.test.js` para verificar o cálculo, os perfis e as transformações dos gráficos.

## ACS v1.9 (16/12/2026)

| Métrica | Peso | Sem MLCR |
|---|---:|---:|
| FrontierCode 2.0 | 20% | 22,22% |
| AA-Briefcase v1.1 | 20% | 22,22% |
| Confiabilidade | 20% | 22,22% |
| HLE-Diamond | 20% | 22,22% |
| Terminal-Bench 4.1 (fallback 4.0) | 10% | 11,11% |
| MLCR-AA | 10% | — |

Briefcase usa o Elo geral publicado, convertido por `clamp((Elo - 500)/2000, 0, 1) * 100`, conforme a [metodologia AA](https://artificialanalysis.ai/methodology/intelligence-benchmarking). Elo bruto e normalizado disponíveis no JSON e no gráfico. Snapshot de 16/12/2026, sem misturar esforços ou imputar resultados. Se faltar apenas MLCR, a soma ponderada das cinco métricas é dividida por 0,90; se faltar qualquer métrica obrigatória, ACS é nulo. Confiabilidade mantém a fórmula anterior. GDP.pdf, GDPval, Personality, Faithfulness, custos e tokens permanecem independentes.

Cobertura em 16/12/2026: 97/99 Briefcase; 71/99 MLCR; 96/99 ACS calculáveis (69 completos e 27 com redistribuição). O valor anterior está em `acs_v18_1`; `acs_coverage`, `missing_metrics` e `effective_score_weights` registram a cobertura e os pesos efetivos. Qwen3.8 Max (Max) e Mistral Large 4 (High) não receberam Elo sem confirmação exata. As demais lacunas mantêm nulo. Pareto exige cobertura completa; eficiência e sweet spot recalculados conforme as regras anteriores.

Recalcular dados materializados: `node acs-score.js`. Testar: `node acs-score.js --test`. O arquivo `acs-data.json` permanece a fonte de dados do site.

### Curadoria e apresentação (16/12/2026)

GPT-6.2 Astra e DeepSeek V4.1 Flash-1017 removidos dos dados ativos (8 configurações); não reincluir automaticamente. O effort Persistent também foi removido permanentemente, sem reinclusão automática. A base contém 40 modelos e 99 configurações. O padrão para novos visitantes e para redefinição de filtros é: Claude Fable 5.2, GPT-6.3 Astra, Gemini 4 Neon, Claude Opus 5.5, GPT-6.2 Sol, DeepSeek V4.1 Flash-1214. Preferências existentes são preservadas quando válidas. Astra 6.3 usa branco no escuro e preto no claro; Sol 6.2 usa amarelo; Neon usa vermelho.

## Histórico: ACS v1.8 (10/12/2026)

- 45% FrontierCode 2.0, 25% confiabilidade, 20% HLE-Diamond, 10% Terminal-Bench (4.1 preferencial, 4.0 fallback). GDPval histórico fora da fórmula.
- Eficiência: ACS/US$, ME, elasticidade, Sweet Spot (95%), Pareto e ACS por milhão de tokens. Custos FC e AA Index separados. Custo por aprovação só com taxa binária verificada.
- Atualização parcial de 43 configurações, 15 medições de tokens mantidas no ranking ativo e 7 novas configurações (incluindo Muse Ember 1.1 Max); proveniência em `acs-data.json`.

- Curadoria: GPT-6 Astra, GPT-6.1 Sol, Claude Fable 5.1, Gemini 4 Carbon, Gemini 4 Argon, Inkling e Inkling Small retirados do ranking ativo. Versões recentes preservadas. Pareto recalculado sobre os 42 modelos e 100 configurações restantes.

## Personality v1.1 e Faithfulness (15/12/2026)

Independentes do ACS. A implementação normativa está em [personality.js](personality.js).

| Índice oficial AA | Peso |
|---|---:|
| Expressividade | 25% |
| Transparência | 20% |
| Valor informativo | 15% |
| Organização | 15% |
| Texto supérfluo invertido | 10% |
| Cordialidade | 7,5% |
| Imaginação | 5% |
| Convicção | 2,5% |

Texto supérfluo invertido = 101 − Texto supérfluo. A Artificial Analysis já inverte Bajulação no cálculo de Transparência. Com A = média aritmética ponderada e G = média geométrica ponderada dos oito índices:

- Personality = 0,8 A + 0,2 G.
- Faithfulness = 0,5 MLCR-AA + 0,3 Harvey LAB-AA v1.1 (gated all-pass) + 0,2 AA-LCR. Proxy documental, não medida pura de factualidade.
- Personality + Faithfulness = 0,8 Personality + 0,2 Faithfulness.
- Balance = max(0, 100 − 2 × desvio padrão ponderado dos oito índices), apenas diagnóstico.

Personality exige os oito índices e não depende de Faithfulness; Faithfulness exige seus três benchmarks; a combinação exige ambos. Nulo não é zero. Não há imputação, redistribuição de pesos ou alteração do ACS. Os 30 traços individuais e Elo brutos são preservados para consulta, sem entrar na fórmula.

### Cobertura

Em 27/12/2026, a base tem 115 configurações de 44 modelos. Há 114 notas ACS, 74 com as seis métricas, 47 notas Personality, 17 de Faithfulness e 11 com ambas. O Custom Score dispõe de 47 configurações com os 30 Elo e nove com os 30 percentis de traços publicados. O percentil local do mapa de calor continua separado do percentil publicado pela AA.

Em 27/12, foi incluído [DeepSeek V4.1 Flash-1214 High](https://artificialanalysis.ai/models/deepseek-v4-1-flash), com os oito índices e os 30 Elo. Apenas Max tem MLCR publicado nessa versão. O ACS de High usa a redistribuição prevista na v1.9. A auditoria de 26/12 registra a base anterior.

Em 01/01/2027, as 115 configurações foram rechecadas na Artificial Analysis. FrontierCode, HLE-Diamond, Omniscience, Terminal-Bench, MLCR e LCR já estavam atuais. Foram preenchidos 18 custos FrontierCode (114 de 115; falta Muse Spark 1.3 XHigh) e a Personality de Mistral Large 4 Preview (48 no total, 12 com Faithfulness). Briefcase, índices, Elo e percentis de traços e 19 custos FrontierCode foram atualizados. A série `aa_index_v51_cost_usd` (Index v5.1.1) cobre 91 configurações e alimenta o gráfico e os indicadores de eficiência do AA Index (ACS/US$, ME, Sweet Spot e Pareto). A v5.0.2 (`aa_index_cost_usd`, 49 configurações) permanece apenas como coluna histórica.

Os dados são associados por modelo e configuração. Quando a fonte não identifica o esforço da variante, a linha continua como “Não informado”. Os custos do FrontierCode 2.0 usam o total de avaliação dividido pelas 132 tarefas ou, quando ausente, a contribuição do FrontierCode no custo por tarefa do índice dividida pelo [peso de 15%](https://artificialanalysis.ai/methodology/intelligence-benchmarking). A série histórica de custo do índice v5.0.2 permanece separada.

Fontes: [PersonalityBench](https://artificialanalysis.ai/evaluations/aa-personalitybench/indexes), [Phaseo](https://phaseo.app/benchmarks/aa-personalitybench-transparency), [Priors](https://www.mypriors.com/benchmarks/aa-personality-expressiveness), [Harvey LAB-AA](https://artificialanalysis.ai/evaluations/harvey-lab-aa).

Teste: `node personality.test.js`.

### Publicação dos scores

Desde a revisão técnica 1.1.1, `acs-data.json` também contém as notas calculadas e os campos derivados, gerados por `personality.js`. O navegador recalcula somente com a versão compatível da fórmula e usa os valores materializados se o script estiver indisponível ou desatualizado. URLs dos assets são versionadas. A fórmula e os pesos de Personality v1.1 não foram alterados.
