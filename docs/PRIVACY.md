# Daten und Elternbereich

Öffentliche Beispiele verwenden ausschließlich erfundene Daten. Kein Profil, Gespräch, Screenshot mit echten Kindern, Schlüssel oder Datenbankabzug gehört ins Repository. Der Entwicklungsstand verwendet keine Anmeldung und keine Telemetrie.

Die Forscherfragen speichern die gewählte Aufgabe, Lernzielwahl, aktuelle Hilfe und Fehlversuche sowie die Kennung und den Hilfestatus jedes Abschlusses lokal im Spielstand. Die Websitedaten der lokalen Adresse zu löschen entfernt auch diesen Verlauf.

R1 verbindet das Tablet einmalig mit dem Elternkonto. Kinder brauchen keine Kontaktadresse. Nutze eine interne Familien-ID und den notwendigen Bezug zu OIDC-Aussteller und Subjekt. Prüfe die Familienzugehörigkeit serverseitig bei jedem Zugriff, auch bei Export, Synchronisierung und Profilwechsel. Teste mit zwei getrennten Familien. Lokale Daten beim Abmelden kontrolliert entfernen.

Eltern sehen Lernverlauf, Hilfen, Interessen, nächste Schritte und passende Alltagsideen am Smartphone. Ziele gelten zeitlich begrenzt. Vor PDF-Export in R2 wählen Eltern Zeitraum, Kompetenzen, anonymisierte Aufgabenbeispiele und beobachtete Strategien. Vorschau ohne Noten oder Diagnosen. Keine automatische Übermittlung an Schulen.

Gesprächsgedächtnis nur nach Aktivierung, strukturiert, einsehbar und löschbar. Keine Rohgespräche, Namen, Unterschriften oder Audiodaten in Logs. Vor externem Betrieb Anbieter, Löschfristen, Widerruf, Sicherungen und Datenflüsse prüfen. Sprachmodus mit sichtbarer Aufnahme und sofortigem Stopp. Bei ausgeschalteter KI dürfen keine Anfragen an Modellanbieter erfolgen.

## Lokaler Entwicklungschat

Nur Erwachsene nutzen den Modus mit synthetischen Testdaten. Die lokale Vorschau bindet an die Loopback-Adresse. Der lokale Zugriff benötigt keinen Schlüssel. Der Server prüft die direkte Loopback-Verbindung, Host und Ursprung einschließlich Port. Lokale Programme können ebenfalls auf den Chat zugreifen. Eine Nachricht sendet Text, ausgewählte Zustandswerte ohne Spitznamen, die letzten Gesprächsbeiträge und freigegebene UI-Quelldateien über die angemeldete Codex CLI an den Modelldienst. Eine optionale Szenenaufnahme kann sichtbare Namen enthalten. Vor dem Senden prüfen. Bilder werden nicht im Projektverlauf abgelegt.

Die CLI erzeugt nur Vorschläge. Der lokale Server prüft den Zweig m1, die Dateiliste und den Ausgangsstand. Erst nach manueller Prüfung übernimmt er Ersetzungen. Weder der Chat noch seine Schnittstelle gehören zum Produktionsbuild.
