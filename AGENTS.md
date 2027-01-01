# ACS — Agent Coding Score

Static ranking site. `index.html` loads `acs-data.json` via `fetch` (same folder, `cache: no-store`).

## Files

- `index.html` — UI only, no inline data. Keep the `fetch('acs-data.json')` loader.
- `acs-data.json` — source of truth: `{version, updated, records[], score_weights, watchlist}`. Keep 2-space indent.
- `README.md` — public intro + links.

## Local preview

`fetch` fails on `file://`. Always serve from `ACS/`:

```bash
python3 -m http.server
# http://localhost:8000/
```

## Update data vs HTML

- Dados (notas, modelos, pesos): editar só `acs-data.json`. Nunca colar o JSON de volta para dentro do HTML — isso desfaz a separação, incha o `index.html` (~21K → ~70K), polui o diff e quebra o fluxo de update rápido.
- HTML pode ser editado normalmente (layout, filtros, gráfico). Só preserva o loader `fetch('acs-data.json')` e o contrato de campos que o JS consome.
- Preserve schema/types; computed fields (`r`, `gdp`, `acs`, `tb`, `missing_metrics`) must stay consistent with the methodology in the footer.
- Schema evolui conforme pedidos: novos campos/métricas podem entrar ou mudar. Nesse caso, atualizar `acs-data.json` + `index.html` juntos no mesmo commit, bump em `version`/`updated` e descrever a mudança no commit.
- Validate: `python3 -c "import json; json.load(open('acs-data.json'))"`, `node --check` on the main script if HTML changed, and curl both files over local http.

## Deploy & DNS (Cloudflare, conta Hélio)

- Pages project `acs`: Git-connected (`insign/acs`, branch `main`, sem build, root `/`). Push em `main` dispara deploy prod. Preview: `https://acs-1yn.pages.dev`.
- Nunca migrar para Direct Upload (irreversível no projeto; exigiria recriar).
- Domínio `acs.helio.me` bound no Pages + CNAME `acs → acs-1yn.pages.dev` (proxied) na zona `helio.me`. Não criar CNAME manual sem o binding no Pages (causa 522).
- IDs: account `792cdd8dd982975da04155cf8b4d9403`, zone `d31a4a55e761c1afc59c6f30ccf662ca`.

## Pós-mudança

Conferir deploy `success` no Pages, `https://acs-1yn.pages.dev/` 200 e `https://acs.helio.me/` 200.

## Curadoria permanente (16/12/2026)

Não reincluir `GPT-6.2 Astra` nem `DeepSeek V4.1 Flash-1017` nos registros, salvo nova instrução explícita do usuário. Foram removidos do JSON, não apenas ocultados no frontend.

- Não reincluir o effort `Persistent` em nenhum modelo, salvo nova instrução explícita do usuário. Excluir dos dados ativos e da lista de efforts da interface.

# APRENDIZADOS

- Antes de ler ou editar dados, rode `git fetch` e confirme que `main` está igual a `origin/main`; outras sessões publicam direto no GitHub.
