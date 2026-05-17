# Understanding AI & LLMs — Workshop

Live at **https://ai-workshop.badita.org**.

Static site bundling the workshop slide deck, companion app, and source materials. Built from a Claude Design handoff.

## Contents

- `site/index.html` — landing page (deck + companion + docs)
- `site/deck.html` — 37-slide presentation
- `site/companion.html` — participant-facing companion
- `site/docs/` — course design, slide script, runbook, workbook

## Local preview

```sh
docker compose up --build
# open http://localhost:49600
```

## Deployment

The repo runs on the badita.org infrastructure:

- **dockerhost** (`10.10.10.20`) builds + runs the container, binding host port `49600`
- **webgateway** terminates TLS and proxies `ai-workshop.badita.org` → `10.10.10.20:49600`

Update on the server:

```sh
ssh dockerhost
cd /opt/understanding-ai-workshop_badita_org
git pull
docker compose up -d --build
```
