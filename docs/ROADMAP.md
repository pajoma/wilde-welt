# Umsetzungsplan

Jede Änderung beginnt mit dem Spielerlebnis. Danach folgen prüfbare Spezifikation, Arbeitsschritte und Implementierung.

## B und R0 · Stand auf m1

Das Grundgerüst und die [erste spielbare Expedition](M1.md) sind umgesetzt. Beide Zahlenfolgen, die Hilfen, die Spurensuche und das Forschungsbuch sind im Produktionsbuild offline geprüft. Der Entwicklerchat ist separat verfügbar.

Offen bleibt der freiwillige [Spieltest auf dem Tablet](handover.md). Danach die größten Hürden beim Lesen und Bedienen priorisieren.

## R1 · Arktis

Station, Weltkarte, [fünf Expeditionen bei Spitzbergen](WORLD.md#rückkehr-nach-spitzbergen), Fernglas, Ränge, Finn und dynamische Wiederholungen. Beim Wechsel zwischen Meereis und Tundra die Rückkehr zu einer bekannten Stelle und die getrennten Bucheinträge prüfen. Kompetenzmodell mit synthetischen Verläufen prüfen. Elternansicht, OIDC und Synchronisierung erst nach bestandenen Zugriffstests aktivieren. Offline auf Tablet spielen und am Smartphone genau einen synchronisierten Verlauf sehen.

## R2 · Neue Begegnungen

Zahlen bis 20, weitere Regionen, Sprachmodus, individuelles Team, Quartett, Station und PDF-Export. Gespräch abbrechen und ohne Verlust weiterspielen können.

## R3 · Weltreise

Zahlen bis 100, Multiplikation, Division, Maße, eigene Projekte und regionsübergreifende Forschung. Vor öffentlichem Dienst Datenschutz, Betrieb, Medienrechte und optionales Abo prüfen.

## Entwürfe ohne Releasezuordnung

Die [Weltkarte](WORLD.md) und die [Tierwünsche](EXPEDITIONS.md) beschreiben zusammen 62 Tierexpeditionen einschließlich der spielbaren Narwalreise. Die [sechs Personen im Team](CHARACTERS.md) übernehmen je nach Forschungsfrage unterschiedliche Aufgaben. Für die spätere Ausarbeitung der Forscherfragen zuerst die beiden Bedeutungen der Vier an der Suche nach K7 erproben.

Für die eigene Kategorie [Fabelwesen](FABELWESEN.md) liegen drei Vorschläge vor. Vor der Umsetzung die jeweilige Erzählfassung und ihre Nutzung klären. Mit Kindern prüfen, ob sie eine Beobachtung von einer Erzählung unterscheiden können.

## Lernpfad neben der Expedition · Stand auf m1

Die Schritte 1 bis 3 sind auf m1 als eigenständige Forscherfragen umgesetzt. Die späteren Releases integrieren die Lernziele in weitere Geschichten.

1. Lernziele mit NRW und KMK abgleichen, in Phasen ordnen und je Ziel vier Spielarten formulieren.
2. JSON-Vertrag, Lösung, Fehlerpfad und Auswahl mit synthetischen Testfällen absichern. Die beiden Arktisfolgen erhalten.
3. Forschungsfragen offline vom Buch aus anbieten. Freie Zielwahl und Wiederaufnahme prüfen.
4. Mit Kindern insbesondere Leselänge, Erklärung des Rechenwegs und den Transfer auf Material beobachten. Die Stufen des Kompetenzmodells in R1 gesondert erproben.

Die [Zehnerrunden](CURRICULUM.md#drei-runden-pro-lernwoche) laufen offline. Die [Simulation](../tests/rounds.test.mjs) prüft 160 Lernwochen mit drei Runden pro Woche. Im Spieltest beobachten, ob das Kind die Bedeutung der Ergebnisse erklären kann und wann es bei Wiederholungen nur noch die Antwort erinnert.
