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
