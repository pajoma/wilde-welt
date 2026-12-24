# Lernsteuerung

## Forscherfragen auf m1

Der [Lernpfad](CURRICULUM.md) beginnt mit den Grundlagen bis 10. Das Zahnrad erlaubt die Vertiefung eines einzelnen Ziels. Die Auswahl erfolgt lokal in der Reihenfolge der Phasen und Spielarten. Die Arktisgeschichte hat weiterhin zwei feste Runden.

- Ein Fehler zeigt den nächsten Rechenschritt und erlaubt einen weiteren Versuch. Nach zwei Fehlern kann Nora die Lösung zeigen. Auch freiwillige Hilfe markiert den Abschluss als unterstützt.
- [Drei Runden mit je zehn Abschlüssen](spec/decisions/BDR-002-lernrunden.accepted.md) bilden eine Lernwoche. Nach Frage zehn zeigt die App die letzte Lösung und den Abschluss. Eine neue Runde beginnt erst auf Wunsch. Das gilt auch beim Üben eines einzelnen Ziels.
- Die [automatische Auswahl](../packages/learning-engine/rounds.ts) beginnt jede Phase mit zwei Zielen. Die übrigen kommen im Verlauf der geplanten Lernwochen hinzu. Am Anfang und in der Mitte einer Runde haben neue Grundfragen Vorrang. Ab der zweiten Phase sind die Plätze 2, 5 und 9 für frühere Themen vorgesehen. Nach Hilfe kann die App eine Grundfrage mit einer anderen Aufgabe dazwischen erneut stellen. Ohne Hilfe erscheint in einer automatischen Runde kein Fall doppelt.
- In der freien Zielwahl kommen nur die passenden Aufgaben vor. Eine selbstständige Lösung oder zwei unterstützte Abschlüsse je Grundaufgabe genügen für den Wechsel zu weiteren Wiederholungen. Bei Zielen mit nur vier Fällen kommen einzelne Fälle innerhalb einer Runde erneut vor.
- Alle Abschlüsse zählen für die Lernwoche, auch die aus der freien Zielwahl. Die Einteilung ist ein zeitlicher Vorschlag ohne Kompetenzurteil. Ab Woche 161 stehen alle Phasen zur Wiederholung bereit.
- Die App speichert die aktuelle Frage, Fehlversuche, Hilfe und Abschlüsse lokal. Eine noch unbestätigte Zahl bleibt nur bis zum Neuladen erhalten. Die Arktisgeschichte zählt getrennt.

## Zielvertrag für R1

Eine Beobachtung enthält Ereignis-ID, lokales Profil, Kompetenz, Zahlenraum, Denkhandlung, Aufgabenvariante, Kontext, Spieltag, Versuch, Ergebnis und höchste Hilfestufe. Antwortzeit dient nur der Beobachtung. Doppelte Ereignis-IDs werden einmal gewertet.

## Startregeln für den Spieltest

1. Unbekannt bleibt der Ausgangswert. Ein durchgeführter Versuch ergibt kennengelernt. Erfolg mit Hilfe ergibt unterstützt.
2. Drei eigenständige Erstlösungen mit verschiedenen Varianten in mindestens zwei Kontexten ergeben selbstständig. Nach sieben Tagen bestätigt eine neue unabhängige Transferaufgabe gefestigt. Die Schwellen sind überprüfbare Startannahmen.
3. Ein Fehler erzeugt Übungsbedarf. Ein einmal erreichter Rang bleibt bestehen. Ähnliche Antworten in unabhängigen Varianten begründen eine Hypothese, die eine Kontrastaufgabe prüft. Bei 7 − 3 = 10 z. B. erst Wegnehmen und Hinzufügen mit denselben Gegenständen gegenüberstellen.
4. Über zehn geeignete Aufgaben ungefähr sechs vertraute, drei aktuelle und eine neue wählen. Wiederholung nach 1, 3, 7 und 21 Tagen anbieten. Fehlende Kategorien durch passende Grundlagen ersetzen. Keine Pflicht bei Pausen. Elternziele erhöhen die Priorität innerhalb geeigneter Kandidaten.
5. Wiederholte Fehlversuche, Abbruch oder wachsender Hilfebedarf bieten Anlass für eine leichtere Wahl oder Beobachtungspause. Keine Aussage über Gefühle ableiten.

Teste den Verlauf mit fester Uhr, unterbrochener Sitzung, doppelter Übermittlung, abgelehnter Hilfe und späterem Transfer. Auf m1 prüfen die Tests Rechenregeln, Auswahl und Rundenverlauf. Das Kompetenzmodell folgt in R1.
