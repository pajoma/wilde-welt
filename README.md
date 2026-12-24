# Wilde Welt

_Dein Abenteuer als Tierforscher_

„Ich habe sieben Aufnahmen, aber zwei sind Kopien. Wie viele müssen wir wirklich anhören?“ In Wilde Welt erleben Grundschulkinder auf Expeditionen, wofür sie Mathematik brauchen.

**Stand auf m1 · spielbarer R0-Prototyp.** Du erstellst einen lokalen Ausweis, ordnest mit Max Aufnahmen und entdeckst ein Tier. Die drei Aufgaben bieten Hilfen und einen zweiten Datensatz. Im Zahnrad-Menü lässt sich eine simulierte Textfrage an Nora aktivieren. Das Kind braucht kein Konto. Die Textdemo läuft lokal. Der separate Entwicklerchat nutzt Codex.

**[Mathematik von Klasse 1 bis 4](docs/CURRICULUM.md)**. Über „Forscherfragen“ auf der Startseite oder im Buch übst du in 13 Phasen. Im Zahnrad-Menü lässt sich ein einzelnes Lernziel auswählen. Der [JSON-Katalog](content/curriculum.json) enthält 62 Ziele mit 248 Grundfragen und 5 522 zusätzlichen Zahlenvarianten. Drei Runden mit je zehn Fragen bilden eine Lernwoche. Der Lernpfad läuft offline.

[Projektstand und nächste Schritte auf m1](docs/M1.md) · [Spielablauf und Abnahme](docs/ARCTIC.md)

[Weltkarte und Biome](docs/WORLD.md) · [Geplante Expeditionen nach Erdteilen](docs/EXPEDITIONS.md) · [Fabelwesen und Menschen vor Ort](docs/FABELWESEN.md)

Für den Offline-Test zuerst `pnpm build` und dann `pnpm exec vite preview apps/web` starten. Die angezeigte lokale Adresse einmal online öffnen und die Installation des Service Workers abwarten. Danach im selben Browser offline neu laden. Die Entwicklungsvorschau hat keinen Offline-Cache. Der Spielstand liegt in IndexedDB. „Expedition neu starten“ im Zahnrad-Menü setzt die Reise zurück. Ausweis, Einstellungen, bisherige Versuche und Entdeckung bleiben erhalten. Für einen leeren Spielstand die Websitedaten dieser lokalen Adresse löschen.

[Übergabe](docs/handover.md) · [Entscheidungen](docs/spec/decisions/README.md) · [Entwicklungstagebuch](docs/developer-diary.md) · [Änderungen](CHANGELOG.md)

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

## Feedback mit Codex auf m1

Nur für die lokale Entwicklung mit synthetischen Testdaten. Die Vorschau benötigt eine angemeldete Codex CLI und eine Internetverbindung. Für Anfragen gilt die Nutzung des angemeldeten Kontos.

1. Auf `m1` nach `pnpm install` den Befehl `pnpm dev:feedback` starten. Die Vorschau unter [127.0.0.1:5188](http://127.0.0.1:5188/) öffnen.
2. Die Sprechblase **Feedback** neben dem Zahnrad antippen. Auf `localhost:5188` und `127.0.0.1:5188` öffnet sich die Seitenleiste ohne Schlüssel. Jede Person am Gerät kann den lokalen Chat nutzen. Keine Portweiterleitung einrichten.
3. Szene beschreiben und bei Bedarf **Szene anhängen** wählen. Das Vorschaubild vor dem Senden auf persönliche Daten prüfen. Codex erhält außerdem Szenenkennung, Aufgabenwerte, Bildschirmgröße, die letzten acht Gesprächspaare und die Quellen von `main.tsx`, `station.css`, `crew.tsx`, `feedback.ts`, `DeveloperChat.tsx` und `developer.css` aus `apps/web`.
4. Den vorgeschlagenen Code prüfen. **Auf m1 übernehmen** ändert lokale Dateien und Vite aktualisiert die Ansicht. **Verwerfen** lässt die Dateien unverändert. Keine automatischen Commits oder Pushes. Bei zwischenzeitlichen Änderungen neu anfragen.

Der eigene Chatverlauf liegt ohne Bilder in `.env.feedback.json` im Projektstamm. Die Datei ist von Git ausgeschlossen. **Beitrag löschen** und **Verlauf löschen** entfernen lokale Nachrichten. Bereits übernommene Quelltextänderungen bleiben erhalten. Offene Vorschläge verfallen bei einem Serverneustart. Die reguläre Vorschau und der Produktionsbuild enthalten keinen Entwicklerchat.

## Projekt lesen

| Phase         | Dokumente                                                                                                                                                                                                                                                       |
| ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Design        | [Vision](docs/VISION.md), [Spiel](docs/GAME_DESIGN.md), [Welt](docs/WORLD.md), [Team](docs/CHARACTERS.md), [Gestaltung](docs/ART_DIRECTION.md)                                                                                                                  |
| Spezifikation | [Erste Expedition](docs/ARCTIC.md), [Curriculum](docs/CURRICULUM.md), [Didaktik](docs/PEDAGOGY.md), [Lernsteuerung](docs/LEARNING_ENGINE.md), [KI](docs/AI.md), [Architektur](docs/ARCHITECTURE.md), [Inhalte](docs/CONTENT.md), [Datenschutz](docs/PRIVACY.md) |
| Planung       | [Roadmap](docs/ROADMAP.md)                                                                                                                                                                                                                                      |
| Umsetzung     | [Agent-Anleitung](AGENTS.md), [Skills](skills/)                                                                                                                                                                                                                 |

## Lizenz

Für den aktuellen Stand gilt die im Repository hinterlegte [GNU AGPL v3](LICENSE). Externe Quellen und deren Medien bleiben bei ihren jeweiligen Rechteinhabern.
