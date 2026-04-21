# Musterlösungen: Arbeitsblatt 3 — Kryptographie

> **Hinweis:** Diese Datei ist nur für die Lehrkraft gedacht.
> Die vollständige Musterlösung des Skripts liegt in `solutions/caesar-loesung.js`.

---

## Block 1: Das Programm kennenlernen

### Aufgabe 1.1 — Hilfe aufrufen

`<text>` ist der zu verschlüsselnde/entschlüsselnde Text (in Anführungszeichen,
weil er Leerzeichen enthalten kann). `<verschiebung>` ist die Zahl, um die
jeder Buchstabe verschoben wird (1–25).

`brute-force` probiert alle 25 möglichen Verschiebungen durch und ist nützlich,
wenn man den Schlüssel nicht kennt.

**Was macht `shiftChar`?**
Die Funktion nimmt einen einzelnen Buchstaben und eine Verschiebung.
Sie gibt den Buchstaben zurück, der um die angegebene Anzahl Stellen im Alphabet
weiter hinten steht — mit Umbruch am Alphabetende (nach Z wieder A). Buchstaben,
die keine lateinischen Buchstaben sind (Zahlen, Leerzeichen, Sonderzeichen), werden
unverändert zurückgegeben.

### Aufgabe 1.2 — `shiftChar` verstehen

**Warum `+ 26`?**
JavaScript's `%`-Operator kann bei negativen Zahlen negative Ergebnisse
liefern: `(-3) % 26 = -3`. Durch `+ 26` wird der Wert vor der Modulo-Rechnung
sicher positiv gemacht — und da `(x + 26) % 26 == x % 26` für alle positiven x,
ändert das korrekte Ergebnisse nicht.

**Berechnung von Hand:**
- `'A'` mit Verschiebung 13: Position 0, (0 + 13) % 26 = 13 → `'N'`
- `'Z'` mit Verschiebung 3: Position 25, (25 + 3) % 26 = 2 → `'C'`

---

## Block 2: Verschlüsseln implementieren

### Aufgabe 2.1 — Musterlösung `encrypt`

```javascript
function encrypt(text, shift) {
  let result = "";
  for (let i = 0; i < text.length; i++) {
    result += shiftChar(text[i], shift);
  }
  return result;
}
```

**Zahl als Eingabe:**
`node caesar.js encrypt "123" 3` gibt `"123"` zurück — Zahlen sind keine
Buchstaben und werden von `shiftChar` unverändert zurückgegeben.

**`ABCDEFGHIJKLMNOPQRSTUVWXYZ` mit Verschiebung 3:**
Ergibt `DEFGHIJKLMNOPQRSTUVWXYZABC` — das gesamte Alphabet um 3 Stellen verschoben.
Man sieht sofort die Struktur der Chiffre und dass nur 25 verschiedene Schlüssel existieren.

### Aufgabe 2.2 — Verschiebung 26

```bash
node caesar.js encrypt "Informatik" 26
```

Ergibt `Informatik` — unverändert, da 26 % 26 = 0. Verschiebung 0 und 26 sind äquivalent,
es gibt also nur 25 sinnvoll verschiedene Schlüssel.

---

## Block 3: Entschlüsseln implementieren

### Aufgabe 3.1 — Musterlösung `decrypt`

```javascript
function decrypt(text, shift) {
  return encrypt(text, -shift);
}
```

Die negative Verschiebung dreht die Richtung um. Das `+ 26` in `shiftChar`
sorgt dafür, dass auch negative Verschiebungen korrekt verarbeitet werden.

**`"Inkwfxlxqjzsl nxm kzs"` mit Verschiebung 5 entschlüsseln:**
```bash
node caesar.js decrypt "Inkwfxlxqjzsl nxm kzs" 5
```
Ergebnis: `Verschluesselung ist fun`

**Warum Wiederverwendung statt neuer Funktion?**
Entschlüsseln ist mathematisch dasselbe wie Verschlüsseln mit negativer Verschiebung.
Durch die Wiederverwendung gibt es keinen duplizierten Code — Bugs müssen nur
einmal behoben werden (DRY-Prinzip: Don't Repeat Yourself).

---

## Block 4: Brute-Force

### Aufgabe 4.1 — Musterlösung Schleifengrenzen

```javascript
for (let shift = 1; shift <= 25; shift++) {
```

**`"Zhlm, khbgx Hfz!"` — Lösung:**
```bash
node caesar.js brute-force "Zhlm, khbgx Hfz!"
```
Verschiebung 7 ergibt den lesbaren Text.
(Lehrkraft kann mit `caesar-loesung.js encrypt "..." 7` eigene Testnachrichten erzeugen.)

### Aufgabe 4.2 — Sicherheit

- `"Ifmmp Xpsme"` → Verschiebung 1: `"Hello World"` — sofort lesbar.
- Caesar-Chiffre ist unsicher, weil nur 25 Möglichkeiten existieren und ein
  Computer alle in Millisekunden durchprobiert.
- Substitutionschiffre mit freier Buchstabenzuordnung: 26! ≈ 4 × 10²⁶ Möglichkeiten —
  aber trotzdem durch **Häufigkeitsanalyse** knackbar (im Deutschen kommt 'e' am häufigsten vor).
- AES-256: 2²⁵⁶ ≈ 1,16 × 10⁷⁷ Schlüssel. Bei 10¹⁸ Versuchen/Sekunde würde Brute-Force
  länger als das Alter des Universums dauern.

---

## Block 5: ROT13

### Aufgabe 5.1 — Musterlösung `rot13`

```javascript
function rot13(text) {
  return encrypt(text, 13);
}
```

Alternativ: `return decrypt(text, 13)` — da ROT13 selbstinvers ist, sind beide äquivalent.

**Warum zweimal ROT13 das Original ergibt:**
26 / 2 = 13. Zwei Verschiebungen um je 13 ergeben eine Verschiebung um 26 = 0.

**Spoiler entschlüsseln:**
```bash
node caesar.js rot13 "Qnefgu Inqre vfg Yhxnf' Ingrne."
```
Ergibt: `Darth Vader ist Lukas' Vater.`

### Aufgabe 5.2 — ROT13 vs. Verschiebung 13

Beide Befehle liefern dasselbe Ergebnis — `rot13` ruft intern `encrypt` mit 13 auf.
`decrypt "..." 13` liefert ebenfalls dasselbe, weil encrypt(-13) ≡ encrypt(13) mod 26.

---

## Pädagogische Hinweise

**Häufige Fehler:**
- `result += shiftChar(...)` wird als `result = shiftChar(...)` geschrieben
  → nur der letzte Buchstabe landet im Ergebnis. Guter Anlass, `+=` vs. `=` zu erklären.
- In `decrypt`: `/* ??? */` bleibt leer oder wird durch `shift` ersetzt (statt `-shift`)
  → Programm verschlüsselt nochmal statt zu entschlüsseln.
- In `bruteForce`: Schleife von 0 bis 26 statt 1 bis 25 → Verschiebung 0 gibt
  Originaltext aus (verwirrend), Verschiebung 26 ebenfalls (da 26 % 26 = 0).
- `rot13` wird als `encrypt(13, text)` geschrieben (vertauschte Argumente).

**Erweiterungsmöglichkeiten (für schnellere SuS, kein Pflichtinhalt):**
- Häufigkeitsanalyse: Buchstaben im Geheimtext zählen — der häufigste entspricht
  wahrscheinlich 'e'. Damit kann man den Schlüssel ohne Brute-Force erraten.
- Vigenère-Chiffre: Caesar mit wechselnder Verschiebung je Buchstabe (Schlüsselwort).
- Node.js `crypto`-Modul: `require('crypto')` — echte kryptographische Hashfunktionen
  wie SHA-256 (`crypto.createHash('sha256').update(text).digest('hex')`).
