---

id: ADR-002
title: Lokaler Entwicklerchat
status: accepted
date: 2026-12-23
supersedes: []
superseded_by: []
---

# Lokaler Entwicklerchat

## Kontext

Beim Testen soll die aktuelle Szene direkt besprochen werden können.

## Entscheidung

Codex nur in der lokalen Feedbackvorschau auf m1 anbieten. Auf Loopback ist kein zusätzlicher Schlüssel nötig.

## Begründung

Vorschläge sollen im Kontext der Szene geprüft werden können.

## Folgen und Umsetzung

Chat neben das Spiel schieben. Bilder nur nach Auswahl senden. Änderungen erst nach Bestätigung übernehmen. Verlauf von Git ausschließen.

## Prüfung

Regulären Build ohne Entwicklerchat prüfen. Veraltete oder unzulässige Änderungen ablehnen.
