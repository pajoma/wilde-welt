# Entwicklungstagebuch

## 23.12.2026 · Erste spielbare Expedition zusammengeführt

Die Kinder suchen ein Klopfen unter dem Eis. Damit jede Rechnung einen erkennbaren Zweck hat, verbindet die Uhrzeit die Aufnahmen der Boje mit den Bildern der Kamera. Die ersten Aufgaben ließen sich durch Abzählen lösen. Das Zehnerfeld erscheint jetzt erst zur Hilfe oder nach der Lösung.

Wir haben die [Bildsprache](ART_DIRECTION.md) überarbeitet, die Dialoge gekürzt und den [lokalen Feedbackchat](../README.md#feedback-mit-codex-auf-m1) eingebaut. Die über die Vorschau geänderte zweite Aufgabe nutzt nun ebenfalls den Zahlenblock. Das hellere Design für Ausweis, Dialoge und Tasten gehört zum selben Stand. Die [Entscheidungen](spec/decisions/README.md) halten die Vorgaben für weitere Aufgaben fest.

**Prüfung** · pnpm check bestand mit neun Tests und Produktionsbuild. Die vier Offline-Tests überschritten zuerst das Zeitlimit von 30 Sekunden. Bei der Wiederholung mit 120 Sekunden Limit bestanden alle vier in jeweils unter zehn Sekunden. Der [Spieltest mit einem Kind](handover.md) steht aus.

## 24.12.2026 · Forscherfragen in Zehnerrunden

Der [Lernpfad](CURRICULUM.md) ergänzt die Arktisgeschichte um 13 Phasen mit 62 Lernzielen. Die neue [Rundenregel](spec/decisions/BDR-002-lernrunden.accepted.md) sieht drei Runden mit je zehn Aufgaben pro Lernwoche vor. Bei 40 angenommenen Lernwochen im Jahr ergeben sich über vier Jahre 4 800 Aufgabenplätze. Im simulierten Verlauf ohne Hilfe wurden 3 487 verschiedene Fälle ausgewählt und 1 313 wiederholt. Der Katalog enthält 248 Grundfragen und 5 522 zusätzliche Zahlenvarianten.

Die [einfache Eingabe](spec/decisions/UDR-005-mathematik.accepted.md) beschränkt sich auf Zahlen und Antworten zum Antippen. Ob ein Kind wirklich verstanden hat, was etwa die Vier beim Verteilen und beim Aufteilen bedeutet, bleibt eine Frage für den [Spieltest](handover.md). Auch die beiden Arktisrunden beziehen ihre Fragen und Werte jetzt aus JSON.

**Prüfung** · Beim Abschluss bestanden Typprüfung, 20 Tests und Produktionsbuild mit `pnpm check`. Alle neun Offline-Tests bestanden in einem Durchlauf mit `pnpm e2e --workers=1 --timeout=600000`. Das umfasst die Arktisgeschichte, das Fortsetzen der Forscherfragen und den Übergang nach der zehnten Lösung. Beim früheren Testlauf waren Zeitlimits aufgetreten. Die Prüfung mit einem Kind auf echter Hardware steht aus.
