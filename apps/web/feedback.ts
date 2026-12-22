export function consequence(step: number, short: boolean, delta: number) {
  if (step === 0) {
    if (!short)
      return delta === 1
        ? 'Ein Platz bleibt leer. Da passt ein Bild hin.'
        : `${delta} Plätze bleiben leer. Da passen Bilder hin.`
    return delta === 1
      ? 'Eine Aufnahme bleibt auf der Boje. Vielleicht hören wir da das Klopfen!'
      : `${delta} Aufnahmen bleiben auf der Boje. Vielleicht hören wir da das Klopfen!`
  }
  if (step === 1) {
    if (!short) return 'So zählen wir eine Aufnahme doppelt.'
    return delta === 1
      ? 'Jetzt fehlt eine Aufnahme. War da das Klopfen?'
      : `Jetzt fehlen ${delta} Aufnahmen. War da das Klopfen?`
  }
  if (short)
    return delta === 1
      ? 'Eine Aufnahme hat noch kein Bild.'
      : `${delta} Aufnahmen haben noch kein Bild.`
  return 'So holen wir Bilder doppelt.'
}
