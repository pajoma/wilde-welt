# Inhalte als versionierte Dateien

[Arktis](../content/missions/arctic.json) definiert beide Runden, Uhrzeiten, Lernzielbezüge, Fragen, Hilfen und Auflösungen. Jede Runde enthält die erste Rechnung, die Zahl der Kopien, die bereits vorhandenen Bilder und den passenden Ton. Die Folgeaufgaben übernehmen das vorige Ergebnis. Die Prüfung mit `parseTask` hält diese Expedition im Zahlenraum bis 10.

## Forscherfragen

[Das Curriculum](../content/curriculum.json) hat Version 1. `round.questions` legt zehn Aufgaben je Runde fest. `round.perWeek` bestimmt die drei Runden je Lernwoche. `weeks` gibt die Dauer jeder Phase in Lernwochen an. Die Reihenfolge von `phases` und `goals` ist der Lernpfad. Eine Phase enthält den NRW-Zielzeitpunkt `stage` mit Wert 2 oder 4. Jedes Ziel benennt den Bereich `area`, die Fundstelle `nrwPage` im Sammelband und eine unbewertete `activity`. Kennungen bleiben eindeutig und stabil, weil der Spielstand sie nutzt.

| Feld in einer Aufgabe         | Bedeutung                                                                                                                           |
| ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `id`, `mode`                  | Stabile Kennung und eine der vier Spielarten `discover`, `vary`, `reason`, `transfer`                                               |
| `question`, `hint`, `outcome` | Eine klare Frage, nächster Denkschritt, Folge für die Forschung                                                                     |
| `answer` als Rechnung         | Drei Werte wie `[12, "/", 3]`. Erlaubt sind Plus, Minus, Mal, exaktes Teilen, `div` für den ganzen Quotienten und `%` für den Rest. |
| `answer` als Zahl             | Direkt ablesbarer oder fest vorgegebener ganzzahliger Wert von 0 bis 1 000 000                                                      |
| `answer` als Text             | Genau eine der zwei oder drei verschiedenen Antworten aus `options`. So lassen sich auch Uhrzeiten oder Begründungen auswählen.     |

Optional enthält das Lernziel unter `practice` eine Rechenart, die zulässigen Zahlenpaare und Texte mit den Platzhaltern `{a}`, `{b}` und `{result}`. Die [Inhaltsprüfung](../packages/content-schema/curriculum.ts) erzeugt daraus einzeln adressierbare Übungen. Keine freie Auswertung von Formeln aus JSON. Die [Lernlogik](../packages/learning-engine/practice.ts) rechnet lokal. Fragen und Auflösungen mit festen Zahlen bei jeder Änderung zusammen prüfen.

## Entwürfe für die Weltreise

Für eine [Tierexpedition](EXPEDITIONS.md) zusammen festhalten, wo die Szene spielt, welchem Tier das Kind folgt und wie es das Ergebnis nutzt. Bei einer Rückkehr ins Biom für ein anderes Tier beginnt eine eigene Expedition. Mehrere Aufnahmen allein belegen keine Identität.

Für [Fabelwesen](FABELWESEN.md) die Quelle der jeweiligen Fassung, die erfundene Spielszene und das überprüfbare Ergebnis getrennt beschreiben. Bei Begegnungen mit Menschen vor Ort die Gemeinschaft und die Quelle benennen. Die Entwürfe ändern weder den JSON-Vertrag auf m1 noch gespeicherte Kennungen.

## Freigabe

Jede Tierinformation braucht Aussage, Einheit, Bezug, Quelle und Prüfdatum. Messbereich, typischer Wert und Rekord getrennt erfassen. Erfundenen Beobachtungsdaten einen Spielkontext geben. Keine echten Größen dem Zahlenraum anpassen.

Vor Freigabe alle Referenzen auflösen, jede Variante berechnen und den Pfad ohne KI durchspielen. Prüfe Fehlerfolgen, Sprache, Fakten, Geheimhaltung vor der Begegnung und Medienrechte. Ein fehlerhafter Datensatz soll mit Dateipfad und Feld scheitern. Die Arbeitsanleitungen liegen in skills/.
