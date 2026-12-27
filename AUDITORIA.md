# Revisão do ACS em 26/12/2026

[Conferência por configuração](auditoria-2026-12-26.csv) · [Dados de origem](https://github.com/insign/acs/blob/e5d6330ed6eaffa41aeff40548d7c0c42cfac6d3/acs-data.json) · [Primeiro preenchimento](https://github.com/insign/acs/commit/2b5029a5d3bb25bd5687dff4f7b2ed690f46f591)

A única configuração sem nota ACS é Muse Spark 1.3 XHigh. Não encontrei FrontierCode 2.0 para esse esforço. O resultado Max pertence a outra configuração. Das 113 notas, 74 usam as seis métricas e 39 aplicam a regra vigente de redistribuição do peso de MLCR.

| Configurações com dados | Inicial | Preenchimento | Revisão |
|---|---:|---:|---:|
| ACS | 111 | 112 | 113 |
| Seis componentes completos | 69 | 73 | 74 |
| FrontierCode 2.0 | 113 | 113 | 113 |
| AA-Briefcase | 112 | 113 | 114 |
| Terminal-Bench 4.1 | 111 | 113 | 114 |
| HLE-Diamond, acurácia e anti-alucinação, cada | 114 | 114 | 114 |
| MLCR-AA | 71 | 74 | 75 |
| AA-LCR | 57 | 57 | 57 |
| Harvey LAB-AA | 38 | 38 | 39 |
| Faithfulness | 16 | 16 | 17 |
| Oito índices de personalidade | 38 | 46 | 46 |
| 30 traços em Elo | 7 | 44 | 46 |
| 30 percentis de traços publicados pela AA | 0 | 8 | 9 |
| GDP.pdf AA, todos os critérios | 113 | 113 | 93 |
| GDP.pdf AA, média por tarefa | 32 | 44 | 23 |
| GDP.pdf Surge | 15 | 18 | 25 |
| Custo por tarefa FrontierCode | 45 | 95 | 95 |
| Tokens por tarefa FrontierCode | 19 | 31 | 31 |

## O que foi verificado

A primeira etapa preencheu 1.545 campos de medição em 81 configurações. Na revisão, 797 valores preexistentes foram atualizados, incluindo mudanças de precisão e de população de referência. Outros 105 campos ficaram disponíveis após a identificação das variantes. Esses totais excluem notas derivadas e metadados. Uma atualização de valor não implica erro na coleta anterior.

- O CSV identifica cada variante na Artificial Analysis e no BenchLeader e registra o nome e o esforço anteriores. A comparação usou as páginas dos modelos, os resultados por configuração e as tabelas públicas. As duas fontes compartilham medições da AA. O espelho ajuda a conferir a identidade e a escala, sem constituir uma avaliação independente.
- Há 1.026 correspondências numéricas com as tabelas de [FrontierCode](https://www.benchleader.com/benchmarks/aa_frontiercode_20), [Briefcase](https://www.benchleader.com/benchmarks/aa_briefcase), [TB 4.1](https://www.benchleader.com/benchmarks/aa_terminalbench_41), [TB 4.0](https://www.benchleader.com/benchmarks/aa_terminalbench_40), [Diamond](https://www.benchleader.com/benchmarks/aa_hle_diamond), [acurácia](https://www.benchleader.com/benchmarks/aa_omniscience_accuracy), [anti-alucinação](https://www.benchleader.com/benchmarks/aa_omniscience_non_hallucination), [MLCR](https://www.benchleader.com/benchmarks/aa_mlcr), [LCR](https://www.benchleader.com/benchmarks/aa_lcr), [Harvey](https://www.benchleader.com/benchmarks/aa_harvey_lab) e [GDP.pdf](https://www.benchleader.com/benchmarks/aa_gdp_pdf). Tolerância de arredondamento de 0,051 ponto percentual ou 0,501 Elo em Briefcase. Todos os Elo de [Briefcase](https://artificialanalysis.ai/evaluations/aa-briefcase) foram conferidos por ID.
- A versão 0902 de Qwen3.8 Max corresponde a XHigh. O identificador da AA e as medições de acurácia, anti-alucinação, HLE e TB 4.0 distinguem essa linha. Mistral Large 4 Preview foi separado de Mistral Large 4 High e Medium. A base continua com 114 configurações, agora distribuídas em 44 nomes de modelo. Nove esforços antes não informados foram identificados. Os demais permanecem sem esforço quando a fonte não o especifica.
- A classificação Frontier segue a curadoria do projeto em todas as configurações de Claude Opus 5.6 e GPT-6.3 Astra. Essa marca não participa da nota.
- Os oito índices e o Elo dos 30 traços vieram dos resultados de cada variante. Os percentis de traços só foram registrados quando publicados diretamente no [PersonalityBench](https://artificialanalysis.ai/evaluations/aa-personalitybench). A população do mapa de calor local cresceu, o que pode alterar a posição relativa mesmo sem mudança do Elo individual.
- A nova versão do [GDP.pdf AA](https://artificialanalysis.ai/evaluations/gdp-pdf) usa o PDF original em tarefas agênticas e altera critérios. Para não misturar protocolos, 20 resultados de aprovação integral e 21 médias sem confirmação na versão 1.1 foram preservados em `metric_updates`, no campo `historical_value`. A [tabela da Surge](https://surgehq.ai/benchmarks/gdp-pdf) foi conferida separadamente.
- O [FrontierCode 2.0](https://artificialanalysis.ai/evaluations/frontiercode-2-0) fornece totais para 132 tarefas. Em 23 configurações, o custo médio coincide com a contribuição ponderada do FrontierCode dividida por [0,15](https://artificialanalysis.ai/methodology/intelligence-benchmarking). Nas outras 67 com contribuição publicada, usamos essa divisão para obter o custo. A origem de cada cálculo consta no JSON.

## Limites da confirmação

O CSV distingue lacunas, medições arquivadas e valores históricos sem reconfirmação. Cinco custos e oito totais de tokens do FrontierCode permanecem históricos. Os tokens de entrada cacheáveis não foram inferidos a partir das leituras efetivas de cache. Não foi inferida uma taxa binária de aprovação a partir de notas parciais.

Os custos históricos do índice AA v5.0.2 foram preservados. Cinco custos v5.1 do Gemini Helium foram separados na série v5.1 já usada pela base. Os custos e tokens de versões antigas não foram substituídos pelos da versão atual. A coluna histórica de GDPval foi mantida e o [Elo atual](https://artificialanalysis.ai/evaluations/gdpval-aa) aparece no CSV para conferência. A normalização histórica foi restaurada para Beam 1.0 e Gemini 3.5 Flash-Lite usando os Elo já registrados. Não foi possível reconfirmar o GDPval histórico e TB 4.0 de Step 5. O ACS usa TB 4.1 nessa linha.

Para validar a consistência dos cálculos, execute `node acs-score.js --test`, `node personality.test.js`, `node custom-score.test.js` e `node data.test.js`. Esses testes verificam a base local. Não repetem as consultas externas.
