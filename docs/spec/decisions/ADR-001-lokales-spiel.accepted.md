---

id: ADR-001
title: Offline spielen und lokal bewerten
status: accepted
date: 2026-12-23
supersedes: []
superseded_by: []
---

# Offline spielen und lokal bewerten

## Kontext

Die Expedition soll auch ohne Verbindung funktionieren.

## Entscheidung

Spielstand in IndexedDB sichern. Der Produktionsbuild nutzt einen Service Worker. Die Lernlogik bewertet unabhängig von KI.

## Begründung

Kinder sollen nach einem Verbindungsabbruch weiterspielen können.

## Folgen und Umsetzung

Textdemo und Vorlesen bleiben optional. Rechenlogik vor Änderungen mit Tests absichern.

## Prüfung

Beide Zahlenfolgen nach dem ersten Laden offline spielen. Nach dem Neuladen bleibt eine Entdeckung erhalten.
