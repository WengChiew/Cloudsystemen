# Cloudsystemen: DevSecOps-pipeline voor een Node.js-applicatie

Weng Chiew Ma, s152777@ap.be

Een webapp over landen en gerechten. GitHub Actions test, scant, bouwt en publiceert de app, en installeert ze op mijn eigen VPS.

| Wat | Link |
|---|---|
| App | https://wengchiew.chickenkiller.com |
| Health-endpoint | https://wengchiew.chickenkiller.com/api/health |
| Versie | https://wengchiew.chickenkiller.com/api/version |
| Monitoring | [Grafana-snapshot met stresstest](https://shortoleander1367.grafana.net/dashboard/snapshot/hfLcNEAWV6FrEoQF2kMYxZ0jbdNWtMEd) |

## De app

- Gemaakt met TypeScript, Express, EJS en MongoDB.
- Je maakt een account via **Register** en ziet daarna de landen en gerechten uit de database.
- Een admin kan een land aanpassen via **Edit**.
- Onderaan elke pagina staat welke versie draait en hoe lang al.

## De containers

| Container | Image | Taak |
|---|---|---|
| `app` | eigen image (`Dockerfile`) | De webapp |
| `db` | eigen image (`db/Dockerfile`), gebaseerd op `mongo:8` | Database met schema en testdata |
| `caddy` | `caddy:2.11.9-alpine` | Reverse proxy, HTTPS en certificaat |
| `alloy` | `grafana/alloy:v1.22.1` | Stuurt metingen naar Grafana Cloud |

- Alleen Caddy is bereikbaar van buitenaf, via poort 80 en 443.
- Geen enkele container draait als root.
- De app start pas als de database vragen kan beantwoorden (`service_healthy`).
- De gegevens staan in een volume en blijven bewaard bij een herstart of update.

## De pipelines

| Workflow | Wanneer? | Wat doet hij? |
|---|---|---|
| `ci.yml` | Bij elke pull request | Test de app en de hele stack, en zoekt kwetsbaarheden (`npm audit`, Trivy) en secrets (Gitleaks). Publiceert niets |
| `main.yml` | Bij elke merge naar `main`, of met de hand | Voert de controles opnieuw uit, bouwt beide images en publiceert ze op GHCR |
| `deploy.yml` | Met de hand | Installeert een gekozen versie op de VPS |

Op de VPS wordt niets gebouwd en er staat geen broncode. De VPS haalt alleen de kant-en-klare images op.

### Een versie publiceren

1. Ga naar **Actions → Main build → Run workflow**.
2. Vul een nieuw versienummer in, bijvoorbeeld `v1.0.2`.

De images krijgen dat nummer en de commit krijgt dezelfde git-tag. Zonder versienummer is de commit-hash de versie. Zo is elke image terug te vinden tot haar commit.

### Een versie installeren of terugzetten

1. Ga naar **Actions → Deploy release → Run workflow**.
2. Vul een bestaande versie in, bijvoorbeeld `v1.0.0`.

Een oudere versie installeren werkt op dezelfde manier. De gegevens in de database blijven behouden.

## Lokaal starten

Je hebt Docker nodig. Maak in de hoofdmap een bestand `.env` en vul zelf waarden in:

```
SITE_ADDRESS=localhost
MONGO_USER=
MONGO_PASSWORD=
SESSION_SECRET=
ADMIN_USERNAME=
ADMIN_PASSWORD=
USER_USERNAME=
USER_PASSWORD=
```

Gebruik in `MONGO_PASSWORD` alleen letters en cijfers. Start daarna alles:

```bash
docker compose up -d --build
```

Open https://localhost. Je browser geeft een waarschuwing, want lokaal gebruikt Caddy een eigen certificaat. Op de VPS is het certificaat geldig.

## Secrets

`.env` staat niet in git. De waarden voor de VPS staan in de GitHub-environment `production`. De deploy maakt daarmee het bestand `.env` op de VPS.

## Gebruik van AI

Ik heb Claude gebruikt voor:

- uitleg over Docker, GitHub Actions en monitoring;
- voorstellen voor de code
- het nakijken van mijn bestanden en het zoeken van fouten;
- het schrijven van deze README.

Ik heb de voorstellen zelf toegevoegd, getest en waar nodig aangepast.
