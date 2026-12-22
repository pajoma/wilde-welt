# Ein illustriertes Feldbuch

Naturgetreue Proportionen, handgemalte Texturen und ruhige Bewegungen. Die Arktis verbindet tiefes Fjordblau (#123E50), Gletschereis (#CEE9EC) und warmes Papier (#FFF8E7). Ocker (#EBA945) markiert interaktive Gegenstände mit zusätzlichem Symbol und Text. Dunkle Schrift auf Papier. Handschrift nur für kurze Randnotizen.

## Bildfolge für R0

1. Station im Querformat. Links das Funkgerät, mittig der Ausweis, rechts ein Fenster zum Eis. Nora spricht in kurzen Sätzen.
2. An Deck führt Max zum Aufnahmegerät. Die Szene bleibt beim Rechnen sichtbar. Auf dem Klemmbrett liegen zwei Reihen mit je fünf Plätzen. Zahlenblock und Hilfe bleiben erreichbar.
3. Das Klemmbrett klappt ein. Erst jetzt erscheint das Tier. Die Doppelseite zeigt links das Vergleichsfoto, rechts die Beobachtung und die nächste offene Frage.

Für Figuren zuerst Referenzblatt mit Ansichten und Farbwerten erstellen. Hintergrund, Tier, Geräusche und Bedienelemente getrennt liefern. Im Lexikon später lizenzierte Fotos ergänzen. Quartettporträts erhalten einheitliche Ausschnitte.

Tablet quer bei 1024 × 768 und Elternansicht bei 390 × 844 prüfen. Ziele mindestens 48 CSS-Pixel groß. Tippen als Alternative zum Ziehen, Tastaturfokus, Vorlesen, Untertitel, reduzierte Bewegung und getrennte Lautstärken vorsehen. Geräusche während Aufgaben absenken.

## Medien des Prototyps

Die gemalten Kulissen in `apps/web/public` wurden für Wilde Welt mit OpenAI ImageGen erzeugt. Die Projektlizenz gilt im Umfang der verfügbaren Rechte.

- `station.webp` zeigt den Arbeitsplatz mit Funkgerät am Fjord.
- `deck.webp` zeigt die Aussicht vom Schiff während der Aufgaben.
- `sighting.webp` zeigt die Beobachtung erst nach der Zeitwahl. Das echte Vergleichsfoto zeigt Narwale in Nordkanada. Dr. Kristin Laidre, Polar Science Center, UW · NOAA/OAR/OER. [Original und Rechteangabe bei Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Pod_Monodon_monoceros.jpg), dort als Public Domain ausgewiesen. Für die App verkleinert und als WebP gespeichert.
- Das Kompasssymbol in `icon.svg` und die mit Web Audio erzeugte Knackfolge sind Eigenentwicklungen. Das Geräusch ist kein echter Tierlaut.

Die freigestellten Porträts `nora.webp` und `max.webp` wurden mit OpenAI ImageGen nach dem Figurenblatt für das Projekt erzeugt. Die Projektlizenz gilt im Umfang der verfügbaren Rechte. Beide Figuren sind fiktiv.

Die aktuelle Fassung von Max ist ein eigenständiger Entwurf ohne fotografische Personenvorlage. Die gelbe Jacke und die Kopfhörer machen ihn auf dem Schiff erkennbar.

Nur die Kulissen sind in Gouache gemalt. Max und Nora sind fotorealistische, synthetische Figuren. Als Vorlage für ImageGen dienten ihre bisherigen gemalten Porträts.

Die Kulissen `buoy.webp`, `studio.webp` und `camera.webp` wurden mit ImageGen nach dem gemalten Schiffsdeck erstellt. Die Projektlizenz gilt im Umfang der verfügbaren Rechte. Jede Aufgabe füllt den Bildschirm. Die Motive im oberen Bilddrittel bleiben zwischen den Bedienelementen sichtbar.

Im Tablet-Querformat stehen Figur, Frage und Gerät nebeneinander. Im Hochformat teilen sich Figur und Frage eine Zeile über dem breiten Gerät. Der obere Teil bleibt für die jeweilige Kulisse frei.

Die nächste Aktion bekommt eine große orange Taste mit dunkelblauer Schrift, heller Kontur und deutlicher Druckkante. Sobald das Mikrofon läuft, wandert die Hervorhebung zur nächsten Frage. Hilfe und Wiederholen bleiben zurückhaltend. Unter mehreren möglichen Antworten bleibt jede Wahl gleichwertig.

Im lokalen Feedbackmodus öffnet eine Taste am Bildschirmrand eine Seitenleiste. Die Szene bleibt im Hintergrund erhalten. Eine Aufnahme der Szene erscheint zuerst als Vorschau. Änderungen sind vor dem Übernehmen als alter und neuer Text sichtbar.

Der Feedbackchat teilt sich die Breite mit dem Spiel. Die gesamte Szene weicht nach links aus. Auf schmalen Geräten wechselt die Ansicht vollständig zum Chat. Beim Schließen bleibt der Spielstand erhalten.

Die fünf Max-Porträts wurden mit ImageGen aus der bisherigen gemalten Spielfigur entwickelt. Sie teilen sich Haarfarbe, Kleidung und Proportionen. Die Projektlizenz gilt im Umfang der verfügbaren Rechte.

Die kleinen Geräteansichten in `Equipment.tsx` sind selbst gezeichnete technische Schemata. Linien, Achsen und türkis markierte Bauteile unterscheiden sie von den Kulissen. Die Zeichnungen sind nicht maßstäblich.
