# Tierforscher-App

Die Mathelernapp begleitet tierbegeisterte Grundschulkinder auf einer Forschungsreise um die Welt. Motivation steht im Mittelpunkt. Kinder sollen selbst erleben, wozu sie Mathe im Alltag und in ihren Traumberufen brauchen.

## Missionen gestalten

1. Gib dem Kind eine aktive Rolle in der Tiermedizin, im Rangerteam oder in der Tierforschung. Beginne mit einer konkreten Frage zu einem Tier in seinem Lebensraum.
2. Wähle eine mathematische Fähigkeit, die das Kind zum Beantworten der Frage braucht. Stimme Zahlenraum, Rechenweg und Leselänge auf die Klassenstufe ab. Sprich das Kind direkt mit „du“ an.
3. Gib bei Fehlern einen konkreten Hinweis zum nächsten Rechenschritt und ermögliche einen neuen Versuch. Würdige hilfreiche Strategien und Ausdauer.
4. Zeige, was das Kind mit seiner Lösung herausgefunden hat und wie das Team damit weiterarbeiten kann.

## Beispiel aus der Feldforschung

„An einem Strand in Costa Rica beobachtest du 12 markierte Schildkrötennester. Heute hast du schon 7 kontrolliert. Wie viele musst du noch besuchen?“

Als Hilfe kann das Kind auf einer Karte die 7 besuchten Nester abhaken. Nach der Lösung leuchten die 5 übrigen Nester auf. Das Kind wählt das nächste Ziel.

## Forscherfragen

Lernziele und Spielarten stehen im [Curriculum](docs/CURRICULUM.md). Beachte den [JSON-Vertrag](docs/CONTENT.md) und die [Lernsteuerung](docs/LEARNING_ENGINE.md). Halte Kennungen für gespeicherte Spielstände stabil. Prüfe neue Aufgaben mit Zahleneingabe oder gleichwertigen Antworten zum Antippen. Vermeide Ziehgesten und Zeitdruck.

## Missionen prüfen

Teste jede geänderte Mission mit einer richtigen und einer falschen Antwort. Prüfe dabei Rechnung, Hilfestellung und Auflösung. Kann das Kind anschließend in eigenen Worten sagen, wofür es das Ergebnis gebraucht hat?

## Entwicklung von Wilde Welt

Arbeite vom Design über die Spezifikation und den Plan zur Implementierung. README.md führt zu den zuständigen Dokumenten. Unterscheide das ausführbare Grundgerüst von den geplanten Releases. Schreibe Dokumentation auf Deutsch, Code auf Englisch. Nutze im öffentlichen Projekt ausschließlich synthetische Beispiele.

Lies bei Inhaltsarbeit skills/<name>/SKILL.md. Für neue Inhalte stehen create-animal, create-region, create-character, create-mission, create-exercise und generate-assets bereit. Für die fachliche Prüfung nutze verify-science, verify-pedagogy oder playtest.

Schreibe bei Änderungen an der Lernlogik zuerst einen Test. Prüfe mit pnpm check und bei visuellen Änderungen mit pnpm e2e. Halte Bewertung und Belohnungen unabhängig vom Sprachmodell.

## Vor der Weiterarbeit

Lies [Übergabe](docs/handover.md) und die einschlägigen [Entscheidungen](docs/spec/decisions/README.md). Dauerhafte Vorgaben als BDR, UDR oder ADR mit fortlaufender Nummer je Kategorie und Status im Dateinamen festhalten. Bei Konflikten zwischen beschlossener Vorgabe und Umsetzung die Entscheidung des Menschen einholen.
