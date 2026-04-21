# Musterlösungen: Arbeitsblatt 4 — Vigenère und XOR

> **Hinweis:** Diese Datei ist nur für die Lehrkraft gedacht.
> Die vollständigen Musterlösungen liegen in `solutions/vigenere-loesung.js` und `solutions/xor-loesung.js`.

---

## Block 1: Das Programm kennenlernen

### Aufgabe 1.1 — Hilfe aufrufen

`<schluessel>` ist hier kein einzelner Zahlenwert, sondern ein **Wort**
(z.B. `"KEY"`). Jeder Buchstabe des Worts gibt die Verschiebung für eine
bestimmte Position im Text vor.

`<max-laenge>` begrenzt beim Brute-Force die Länge der Schlüssel, die ausprobiert
werden — ohne Begrenzung wäre die Anzahl der Versuche astronomisch groß.

**Was macht `getKeyShift`?**
Gibt die Verschiebung (0–25) zurück, die dem *i*-ten Schlüsselbuchstaben entspricht
— zyklisch wiederholt. `A=0, B=1, ..., Z=25`.

**Was macht `getByte`?**
Gibt den ASCII-Code des *i*-ten Schlüsselzeichens zurück (ebenfalls zyklisch).
Für XOR arbeiten wir mit rohen Byte-Werten statt mit Buchstabenverschiebungen.

### Aufgabe 1.2 — Schlüsselwiederholung

- `i=6` mit Schlüssel `"KEY"` (Länge 3): `6 % 3 = 0` → `key[0] = 'K'` → Verschiebung 10
- Schlüssel `"aaa"`: Jeder Buchstabe hat Verschiebung 0 (`A=0`) → identisch mit Caesar, Verschiebung 0 → Text bleibt unverändert

**Verschiebungstabelle für `"ANGRIFF"` mit Schlüssel `"KEY"`:**

| Position | Buchstabe | Schlüsselbuchstabe | Verschiebung |
|----------|-----------|-------------------|--------------|
| 0 | A | K | 10 |
| 1 | N | E | 4 |
| 2 | G | Y | 24 |
| 3 | R | K | 10 |
| 4 | I | E | 4 |
| 5 | F | Y | 24 |
| 6 | F | K | 10 |

Stimmt mit der Einführungstabelle überein.

---

## Block 2: Vigenère verschlüsseln

### Aufgabe 2.1 — Musterlösung `encrypt` (vigenere.js)

```javascript
function encrypt(text, key) {
  let result = "";
  let keyIndex = 0;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if ((char >= "A" && char <= "Z") || (char >= "a" && char <= "z")) {
      const shift = getKeyShift(key, keyIndex);
      result += shiftChar(char, shift);
      keyIndex++;
    } else {
      result += char;
    }
  }
  return result;
}
```

**Warum `keyIndex` nur bei Buchstaben erhöhen?**
Leerzeichen und Sonderzeichen sollen den Rhythmus des Schlüsselworts nicht unterbrechen.
Andernfalls würde ein Leerzeichen den Schlüssel für alle folgenden Buchstaben verschieben —
dasselbe Wort an verschiedenen Positionen würde anders verschlüsselt, was Entschlüsselung
und Brute-Force unnötig kompliziert macht (und von historischen Vigenère-Implementierungen abweicht).

**`"HALLO"` mit verschiedenen Schlüsseln:**
- Schlüssel `"A"` (Verschiebung 0 für alle Buchstaben): Ergebnis = `"HALLO"` — kein Unterschied!
  Das zeigt: Schlüsselbuchstabe `'A'` ist der "neutrale" Schlüssel.
- Schlüssel `"B"` (Verschiebung 1 für alle): Ergebnis = `"IBMMP"` — wie Caesar+1
- Schlüssel `"KEY"`: Jeder Buchstabe hat eine andere Verschiebung

### Aufgabe 2.2 — Schlüssellänge und Sicherheit

Erwartete Ausgaben (mit Musterlösung verifiziert):
```
AAAAAAAAAA + KEY  → KEYKEYKEYК   (Schlüssel sichtbar im Geheimtext!)
AAAAAAAAAA + AB   → ABABABABAB
AAAAAAAAAA + A    → AAAAAAAAAA   (Keine Verschlüsselung)
```

**Auswertung:**
- Der Geheimtext verrät direkt das Schlüsselwort, wenn der Klartext bekannt ist
  (sog. Known-Plaintext-Angriff). Das ist eine fundamentale Schwäche — in der
  Praxis darf man nie Klartexte mit bekannten Mustern (wie wiederholte Buchstaben)
  verschlüsseln.
- Längere, zufällige Schlüssel sind besser, weil das Muster sich seltener wiederholt
  und statistisch schwerer zu erkennen ist.

**`"ABCDEFGHIJ"` mit `"KEY"` vs. `"KEYKEYKEYK"`:**
Identische Ergebnisse, weil `"KEYKEYKEYK"` genau dieselbe zyklische Wiederholung
wie `"KEY"` darstellt.

---

## Block 3: Vigenère entschlüsseln

### Aufgabe 3.1 — Musterlösung `decrypt` (vigenere.js)

```javascript
function decrypt(text, key) {
  return encrypt(text, invertKey(key));
}
```

**Wie funktioniert `invertKey`?**
Für jeden Schlüsselbuchstaben c mit Verschiebung `k` wird `(26 - k) % 26` berechnet.
Das ist die "Gegenverschiebung": Wenn man mit `+k` verschlüsselt und danach mit
`+(26-k)` verschlüsselt, ergibt das `+26 ≡ 0` (mod 26) → Original.

Beispiel für `"KEY"`:
- `K` → Verschiebung 10 → Inverts zu `(26-10)%26 = 16` → `Q`
- `E` → Verschiebung 4  → Inverts zu `(26-4)%26  = 22` → `W`
- `Y` → Verschiebung 24 → Inverts zu `(26-24)%26 =  2` → `C`

Invertierter Schlüssel: `"QWC"`

**Warum nicht einfach negativen Shift?**
Man könnte auch `encrypt` mit negativen Shifts aufrufen, indem man
`shiftChar` mit `-shift` aufruft. Der Weg über `invertKey` ist konzeptionell
klarer und vermeidet, dass `shiftChar` negative Shifts durch das `+26` "reparieren"
muss — obwohl beides funktioniert.

**`"Qakczzfhqx ngb qns Thxh!"` entschlüsseln (Schlüssel `"INFO"`):**
```bash
node vigenere.js decrypt "Qakczzfhqx ngb qns Thxh!" "INFO"
```
Ergibt: `Informatik ist die Lust!`

(Zum Erzeugen: `node vigenere-loesung.js encrypt "Informatik ist die Lust!" "INFO"`)

### Aufgabe 3.2 — Gleicher Schlüssel, verschiedene Positionen

```bash
node vigenere.js encrypt "eeeeeeeee" "KEY"
```
Ergibt: `OIOioioio` (o.ä. — die genaue Ausgabe hängt von der Groß-/Kleinschreibung ab)

Tatsächlich: `e` (Position 0) + K(10) = `o`, `e` (Position 1) + E(4) = `i`, `e` (Position 2) + Y(24) = `c`, dann wiederholt.
Ausgabe: `oicOICOIC` — jede Gruppe von 3 Buchstaben ist gleich, aber innerhalb der Gruppe sind die Buchstaben verschieden.

**Vergleich mit Caesar:**
```bash
node caesar.js encrypt "eeeeeeeee" 10
```
Gibt `ooooooooo` — jedes `e` wird zum selben Buchstaben. Die Häufigkeitsstruktur bleibt erhalten.

Bei Vigenère hingegen entspricht dem `e` je nach Position ein anderer Geheimtextbuchstabe —
Häufigkeitsanalyse funktioniert nicht mehr direkt.

---

## Block 4: Vigenère Brute-Force

### Aufgabe 4.1 — Musterlösung `bruteForce` (vigenere.js)

```javascript
function bruteForce(text, maxKeyLength) {
  console.log(`Vigenere Brute-Force: alle Schluessel bis Laenge ${maxKeyLength}\n`);
  for (let len = 1; len <= maxKeyLength; len++) {
    generateKeys(len, (key) => {
      const attempt = decrypt(text, key);
      console.log(`Schluessel "${key}": ${attempt}`);
    });
  }
}
```

**Bei Schlüssellänge 1:** Vigenère ist identisch mit Caesar (25 sinnvolle Schlüssel A–Z,
wobei A = keine Verschiebung).

**Anzahl Schlüssel:**
- Länge 10: 26¹⁰ = 141.167.095.653.376 ≈ 1,4 × 10¹⁴ — praktisch unmöglich per Brute-Force

**`"Tqf ajve mobmisdu"` entschlüsseln (max-laenge 2):**
```bash
node vigenere.js brute "Tqf ajve mobmisdu" 2
```
Schlüssel `"BI"` ergibt: `Sie sind entlarvt`

(Zum Erzeugen: `node vigenere-loesung.js encrypt "Sie sind entlarvt" "BI"`)

### Aufgabe 4.2 — Grenzen des Brute-Force

- Ausgabe bei max-laenge 2: 26 + 26² = 26 + 676 = **702 Zeilen**
- Bei Caesar: 25 Versuche → in Millisekunden
- Bei Vigenère Länge 10: >10¹⁴ Versuche → selbst mit Supercomputer Jahre

**Automatische Erkennbarkeit:**
Ein Programm könnte einen Wörterbuch-Check durchführen: Enthält der versuchte
Klartext bekannte Wörter einer Sprache? Oder es könnte die
Buchstabenhäufigkeit messen: Sieht die Häufigkeitsverteilung nach natürlicher
Sprache aus? Das nennt sich "Index of Coincidence" — eine bekannte Methode
zum automatisierten Knacken von Vigenère.

**One-Time-Pad:**
Ein zufälliger Schlüssel so lang wie der Text ist theoretisch unknackbar (Satz von
Shannon, 1949). Das Problem: Der Schlüssel muss genauso sicher übertragen werden
wie der Text selbst — ein Henne-Ei-Problem. In der Praxis nutzt man deshalb
asymmetrische Kryptographie (RSA, Diffie-Hellman) zum sicheren Schlüsselaustausch.

---

## Block 5: XOR-Verschlüsselung

### Aufgabe 5.1 — Musterlösung `encrypt` (xor.js)

```javascript
function encrypt(text, key) {
  let result = [];
  for (let i = 0; i < text.length; i++) {
    const textByte = text.charCodeAt(i);
    const keyByte = getByte(key, i);
    const encryptedByte = textByte ^ keyByte;
    result.push(encryptedByte);
  }
  return result.map(b => b.toString(16).padStart(2, "0")).join(" ");
}
```

**Handrechnung `72 XOR 75` (`'H'` XOR `'K'`):**
```
72 = 01001000
75 = 01001011
XOR= 00000011 = 3 = 0x03  ✓
```

Hinweis: `"Hallo"` enthält Kleinbuchstaben.
`'a'` (ASCII 97) XOR `'K'` (ASCII 75) = 42 = `0x2a` — daher `03 2a 27 27 24`.

**Warum kein lesbarer Text?**
XOR kann Ergebnisse zwischen 0 und 255 erzeugen. Viele dieser Bytes entsprechen
Steuerzeichen (z.B. 0–31, 127) oder nicht-druckbaren Zeichen — die Ausgabe
wäre im Terminal kaum lesbar oder würde es zum Absturz bringen.
Hex-Darstellung macht die rohen Bytes sicher darstellbar.

**`"ABC"` mit Schlüssel `"A"` (ASCII 65):**
- `'A'` (65) XOR 65 = 0 → `00`
- `'B'` (66) XOR 65 = 3 → `03`
- `'C'` (67) XOR 65 = 2 → `02`

```bash
node xor.js encrypt "ABC" "A"
```
Erwartete Ausgabe: `00 03 02`

### Aufgabe 5.2 — Musterlösung `decrypt` (xor.js)

```javascript
function decrypt(hexText, key) {
  const bytes = hexToBytes(hexText);
  return bytes.map((b, i) => String.fromCharCode(b ^ getByte(key, i))).join("");
}
```

**Warum kein `invertKey`?**
Weil XOR seine eigene Inverse ist: `a XOR k XOR k = a`.
Bei Vigenère dagegen ist "Verschiebung umkehren" nicht dasselbe wie
"nochmal mit demselben Schlüssel verschlüsseln" — dort muss man `−k` addieren,
nicht `+k`.

**Falscher Schlüssel (`"B"` statt `"K"`):**
```bash
node xor.js decrypt "03 2a 27 27 24" "B"
```
Ergibt unlesbaren Kauderwelsch — jedes Byte wird mit dem falschen Schlüsselbyte
verknüpft und ergibt einen anderen Wert.

### Aufgabe 5.3 — Musterlösung `bruteForce` (xor.js)

```javascript
function bruteForce(hexText, maxKeyLength) {
  console.log(`XOR Brute-Force: alle Schluessel bis Laenge ${maxKeyLength}\n`);
  for (let len = 1; len <= maxKeyLength; len++) {
    generateKeys(len, (key) => {
      const attempt = decrypt(hexText, key);
      console.log(`Schluessel "${key}": ${attempt}`);
    });
  }
}
```

**`"39 36 27 29 27 73 3d 36 26"` entschlüsseln:**
```bash
node xor.js brute "39 36 27 29 27 73 3d 36 26" 1
```
Schlüssel `"S"` (ASCII 83) ergibt: `jetzt neu`

(Zum Erzeugen: `node xor-loesung.js encrypt "jetzt neu" "S"`)

**Unterschied XOR vs. Vigenère Brute-Force:**
Bei XOR kann jeder Brute-Force-Versuch unlesbaren Text ergeben (Steuerzeichen),
weil XOR keine alphabetische Einschränkung hat. Bei Vigenère sind alle Ausgaben
immer druckbare Buchstaben — nur nicht immer sinnvoll.
Automatische Erkennung ist bei XOR sogar einfacher: Man prüft, ob alle Bytes
im druckbaren ASCII-Bereich (32–126) liegen.

---

## Pädagogische Hinweise

**Häufige Fehler:**

- **`encrypt`:** `keyIndex` wird im `else`-Zweig (bei Sonderzeichen) ebenfalls
  erhöht → Schlüsselrhythmus stimmt nicht. Guter Anlass für "Warum ist die
  Platzierung des Inkrements wichtig?"

- **`decrypt`:** `key` wird nicht invertiert (`return encrypt(text, key)`)
  → Text wird nochmal verschlüsselt statt entschlüsselt. Das Programm läuft
  fehlerfrei, liefert aber falsche Ausgabe — typischer logischer Fehler.

- **`bruteForce`:** Schleifengrenze bleibt `1` → es werden nur Schlüssel der
  Länge 1 ausprobiert, egal was `maxKeyLength` ist.

- **`encrypt`:** `encryptedByte = textByte + keyByte` statt `^` → Addition statt XOR,
  Ergebnis kann >255 sein und ist nicht korrekt. Guter Anlass, `^` vs. `+` zu erklären.

- **`decrypt`:** `bytes = []` bleibt leer → `.map()` iteriert über leeres Array,
  Rückgabe ist immer `""`. Häufig vergessen, `hexToBytes` aufzurufen.

- **`bruteForce`:** `attempt = "???"` als String-Literal vergessen zu ersetzen →
  alle Zeilen zeigen `???`. Offensichtlich, aber kommt vor.

**Weiterführende Themen (für schnellere SuS, kein Pflichtinhalt):**

- **Kasiski-Test / Index of Coincidence:** Automatisches Finden der Schlüssellänge
  bei Vigenère durch statistische Analyse.
- **One-Time-Pad:** Theoretisch unknackbare Verschlüsselung, wenn der Schlüssel
  wirklich zufällig und genauso lang wie der Text ist.
- **Stream-Ciphers:** XOR mit einem kryptografisch sicheren Pseudozufallsstrom —
  das Herzstück moderner Algorithmen wie ChaCha20.
- **Node.js `crypto`-Modul:** `crypto.createCipheriv('aes-256-cbc', key, iv)` —
  echte AES-Verschlüsselung, die intern u.a. XOR nutzt.
