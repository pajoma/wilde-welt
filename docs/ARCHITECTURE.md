# ADR 001 · Lokale Spiellogik und optionale Dienste

Akzeptierter Entwurf. Die PWA muss ohne Server rechnen können. React und Vite bilden die Oberfläche, PixiJS und Motion folgen mit der illustrierten Spielwelt. UI-Komponenten erhalten nur freigegebene Szenendaten. Die API unter Node.js kapselt Anbieter und spätere privilegierte Vorgänge.

| Paket           | Verantwortung                                           |
| --------------- | ------------------------------------------------------- |
| shared          | gemeinsame Werttypen                                    |
| learning-engine | Rechnung, Lösung, Aufgabenauswahl und Rundenfortschritt |
| mission-engine  | geprüfte Aufgabenfolgen und narrative Konsequenzen      |
| game-engine     | Szenenwechsel und Entdeckungen                          |
| ai              | Auswahlschnittstelle und lokaler Rückfall               |
| content-schema  | prüfbare Inhaltsverträge                                |
| ui              | zugängliche Bedienelemente                              |

In R0 persistiert IndexedDB Szenenstand und Ereignisse atomar. Ein Service Worker hält freigegebene Inhalte je Version zusammen. R1 synchronisiert eine Warteschlange anhand stabiler Ereignis-IDs. Der Server bestätigt einzeln, doppelte Eingänge bleiben wirkungslos. Fortschritt aus bestätigten Ereignissen neu ableiten. Konflikte zwischen Geräten dürfen keine Entdeckung löschen.

## ADR 002 · Identität und Betrieb

Lokal PostgreSQL und Hasura über Compose. Erst serverseitige Familienrechte und Ablehnungstests, dann Profildaten. Google und Apple über OIDC, bei Bedarf Okta als Vermittler. Ein vertrauenswürdiger Dienst ordnet die Identität internen Rollen zu. Admin-Zugang bleibt außerhalb des Browsers. Später S3-kompatible Medien und Betrieb auf Hetzner oder AKS. Entscheidung nach Last und Betriebsaufwand.
