# Entwicklungstagebuch

## 23.12.2026 · Erste spielbare Expedition zusammengeführt

Die Kinder suchen ein Klopfen unter dem Eis. Damit jede Rechnung einen erkennbaren Zweck hat, verbindet die Uhrzeit die Aufnahmen der Boje mit den Bildern der Kamera. Die ersten Aufgaben ließen sich durch Abzählen lösen. Das Zehnerfeld erscheint jetzt erst zur Hilfe oder nach der Lösung.

Wir haben die [Bildsprache](ART_DIRECTION.md) überarbeitet, die Dialoge gekürzt und den [lokalen Feedbackchat](../README.md#feedback-mit-codex-auf-m1) eingebaut. Die über die Vorschau geänderte zweite Aufgabe nutzt nun ebenfalls den Zahlenblock. Das hellere Design für Ausweis, Dialoge und Tasten gehört zum selben Stand. Die [Entscheidungen](spec/decisions/README.md) halten die Vorgaben für weitere Aufgaben fest.

**Prüfung** · pnpm check bestand mit neun Tests und Produktionsbuild. Die vier Offline-Tests überschritten zuerst das Zeitlimit von 30 Sekunden. Bei der Wiederholung mit 120 Sekunden Limit bestanden alle vier in jeweils unter zehn Sekunden. Der [Spieltest mit einem Kind](handover.md) steht aus.
