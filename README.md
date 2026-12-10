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
