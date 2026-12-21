export function consequence(step: number, short: boolean, delta: number) {
  if (step === 0) {
    if (!short)
      return delta === 1
        ? 'Ein Platz bleibt leer. Den können wir für ein Kamerabild nutzen.'
        : `${delta} Plätze bleiben leer. Die können wir für Kamerabilder nutzen.`
    const pending =
      delta === 1
        ? 'Die letzte Abendaufnahme bleibt auf der Boje.'
        : delta <= 3
          ? `${delta} Abendaufnahmen bleiben auf der Boje.`
          : `${delta} Aufnahmen bleiben auf der Boje.`
    return pending + ' Dort könnte das Klopfen sein!'
  }
  if (step === 1) {
    if (short)
      return delta === 1
        ? 'Uns würde ein Original fehlen. Vielleicht steckt darin das Klopfen!'
        : `Uns würden ${delta} Originale fehlen. Darunter könnte das Klopfen sein!`
    return 'So käme derselbe Moment doppelt ins Buch.'
  }
  if (short)
    return delta === 1
      ? 'Eine Aufnahme bleibt ohne Bild. Was schwamm da unter dem Eis?'
      : `${delta} Aufnahmen bleiben ohne Bild. Was schwamm da unter dem Eis?`
  return 'So fordern wir Bilder zweimal an. Wir brauchen nur die fehlenden.'
}
