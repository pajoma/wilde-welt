# Wilde Welt

*Dein Abenteuer als Tierforscher*

„Ich habe sieben Aufnahmen, aber zwei sind Kopien. Wie viele müssen wir wirklich anhören?“ In Wilde Welt erleben Grundschulkinder auf Expeditionen, wofür sie Mathematik brauchen.

**Stand · technisches Grundgerüst.** Die Startseite zeigt eine Funknachricht aus Spitzbergen. Die spielbare Expedition, Anmeldung, KI und Offline-Synchronisierung folgen nach dem [Releaseplan](docs/ROADMAP.md).

## Lokal starten

Node.js 22.18+ aus einer aktuellen LTS-Reihe und pnpm 10 verwenden. Im Projektstamm ausführen.

```sh
pnpm install
pnpm check
pnpm dev
```

Der lokale Webserver zeigt die Vorschau. In einem zweiten Terminal startet `pnpm api` den separaten Statusendpunkt unter `http://127.0.0.1:3000/health`. Für die Rechentests allein genügt `node tests/core.test.mjs` ohne Installation.

- `pnpm format` und `pnpm lint` nutzen Biome.
- Für den Browserlauf den Dev-Server stoppen, dann `pnpm exec playwright install chromium` und `pnpm e2e` ausführen.
- Optional für die spätere Synchronisierung DB_PASSWORD und HASURA_SECRET in der lokalen Shell auf zufällige alphanumerische Werte setzen. Mit `docker compose -f infrastructure/compose.yaml up -d` starten. Hasura läuft lokal auf Port 8080. Mit demselben Befehl und `down` statt `up -d` stoppen. Der Adapter für Profile folgt in R1.

## Projekt lesen

| Phase | Dokumente |
|---|---|
| Design | [Vision](docs/VISION.md), [Spiel](docs/GAME_DESIGN.md), [Welt](docs/WORLD.md), [Team](docs/CHARACTERS.md), [Gestaltung](docs/ART_DIRECTION.md) |
| Spezifikation | [Erste Expedition](docs/ARCTIC.md), [Didaktik](docs/PEDAGOGY.md), [Lernsteuerung](docs/LEARNING_ENGINE.md), [KI](docs/AI.md), [Architektur](docs/ARCHITECTURE.md), [Inhalte](docs/CONTENT.md), [Datenschutz](docs/PRIVACY.md) |
| Planung | [Roadmap](docs/ROADMAP.md) |
| Umsetzung | [Agent-Anleitung](AGENTS.md), [Skills](skills/) |

## Lizenz

Für den aktuellen Stand gilt die im Repository hinterlegte [GNU AGPL v3](LICENSE). Externe Quellen und deren Medien bleiben bei ihren jeweiligen Rechteinhabern.
