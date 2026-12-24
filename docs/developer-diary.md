# Entwicklungstagebuch

## 23.12.2026 · Erste spielbare Expedition zusammengeführt

Die Kinder suchen ein Klopfen unter dem Eis. Damit jede Rechnung einen erkennbaren Zweck hat, verbindet die Uhrzeit die Aufnahmen der Boje mit den Bildern der Kamera. Die ersten Aufgaben ließen sich durch Abzählen lösen. Das Zehnerfeld erscheint jetzt erst zur Hilfe oder nach der Lösung.

Wir haben die [Bildsprache](ART_DIRECTION.md) überarbeitet, die Dialoge gekürzt und den [lokalen Feedbackchat](../README.md#feedback-mit-codex-auf-m1) eingebaut. Die über die Vorschau geänderte zweite Aufgabe nutzt nun ebenfalls den Zahlenblock. Das hellere Design für Ausweis, Dialoge und Tasten gehört zum selben Stand. Die [Entscheidungen](spec/decisions/README.md) halten die Vorgaben für weitere Aufgaben fest.

**Prüfung** · pnpm check bestand mit neun Tests und Produktionsbuild. Die vier Offline-Tests überschritten zuerst das Zeitlimit von 30 Sekunden. Bei der Wiederholung mit 120 Sekunden Limit bestanden alle vier in jeweils unter zehn Sekunden. Der [Spieltest mit einem Kind](handover.md) steht aus.

## 24.12.2026 · Forscherfragen in Zehnerrunden

Der [Lernpfad](CURRICULUM.md) ergänzt die Arktisgeschichte um 13 Phasen mit 62 Lernzielen. Die neue [Rundenregel](spec/decisions/BDR-002-lernrunden.accepted.md) sieht drei Runden mit je zehn Aufgaben pro Lernwoche vor. Bei 40 angenommenen Lernwochen im Jahr ergeben sich über vier Jahre 4 800 Aufgabenplätze. Im simulierten Verlauf ohne Hilfe wurden 3 487 verschiedene Fälle ausgewählt und 1 313 wiederholt. Der Katalog enthält 248 Grundfragen und 5 522 zusätzliche Zahlenvarianten.

Die [einfache Eingabe](spec/decisions/UDR-005-mathematik.accepted.md) beschränkt sich auf Zahlen und Antworten zum Antippen. Ob ein Kind wirklich verstanden hat, was etwa die Vier beim Verteilen und beim Aufteilen bedeutet, bleibt eine Frage für den [Spieltest](handover.md). Auch die beiden Arktisrunden beziehen ihre Fragen und Werte jetzt aus JSON.

**Prüfung** · Beim Abschluss bestanden Typprüfung, 20 Tests und Produktionsbuild mit `pnpm check`. Alle neun Offline-Tests bestanden in einem Durchlauf mit `pnpm e2e --workers=1 --timeout=600000`. Das umfasst die Arktisgeschichte, das Fortsetzen der Forscherfragen und den Übergang nach der zehnten Lösung. Beim früheren Testlauf waren Zeitlimits aufgetreten. Die Prüfung mit einem Kind auf echter Hardware steht aus.

## 24.12.2026 · Ein Tier pro Expedition und drei Geschichten

Seit dem veröffentlichten Stand `9c8174d` haben wir die [Rollen im Team](CHARACTERS.md) und die [Weltreise](WORLD.md) ausgearbeitet. Die 17 Biome liefern 34 erste Ideen. Zwei weitere Regenwaldreisen, acht seltene Arten und drei zusätzliche Ziele bei Spitzbergen ergänzen sie. Von den 22 [Tierwünschen](EXPEDITIONS.md) kommen 15 neu hinzu. Das ergibt 62 Tierexpeditionen einschließlich der spielbaren Narwalreise. Den vorgemerkten Inlandtaipan, „Fasari“ und die Fantasieidee Godzilla zählen wir nicht mit.

[BDR-003](spec/decisions/BDR-003-biome-und-expeditionen.accepted.md) hält den Wechsel zu einer neuen Expedition bei jedem Tierwechsel fest. [BDR-004](spec/decisions/BDR-004-fabelwesen.accepted.md) ergänzt eine eigene Kategorie für Fabelwesen und Begegnungen mit indigenen Gemeinschaften. Die Entwürfe zu Yeti, Nessie und Stállu trennen die Erzählung vom Ergebnis der Untersuchung. Die kulturelle Abstimmung und die Prüfung der Nutzungsrechte stehen vor der Umsetzung noch aus.

**Prüfung** · Die Rechenbeispiele zu K7 und den drei Geschichten wurden mit richtigen und falschen Eingaben gegen die vorhandene Lernlogik geprüft. Die neuen Texte sind Entwürfe. Der Fragenkatalog, die Spielstände und die Oberfläche blieben unverändert. `pnpm check` bestand mit Typprüfung, 20 Tests und Produktionsbuild. Lokale Verweise und Zählung wurden geprüft. Für die Dokumentationsänderungen gab es keinen neuen Browserlauf.
