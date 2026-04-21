// =============================================================================
// caesar-loesung.js — MUSTERLOESUNG (nur fuer Lehrkraft)
// =============================================================================

function shiftChar(char, shift) {
  if (char >= "A" && char <= "Z") {
    const position = char.charCodeAt(0) - 65;
    const newPosition = (position + shift + 26) % 26;
    return String.fromCharCode(newPosition + 65);
  }
  if (char >= "a" && char <= "z") {
    const position = char.charCodeAt(0) - 97;
    const newPosition = (position + shift + 26) % 26;
    return String.fromCharCode(newPosition + 97);
  }
  return char;
}

// Aufgabe 2.1 — Loesung
function encrypt(text, shift) {
  let result = "";
  for (let i = 0; i < text.length; i++) {
    result += shiftChar(text[i], shift);
  }
  return result;
}

// Aufgabe 3.1 — Loesung
// Das Geheimnis: -shift dreht die Verschiebung um.
// Das "+26" in shiftChar sorgt dafuer, dass negative Werte korrekt
// behandelt werden (JavaScript's % kann sonst negative Zahlen zurueckgeben).
function decrypt(text, shift) {
  return encrypt(text, -shift);
}

// Aufgabe 4.1 — Loesung
function bruteForce(text) {
  console.log("Brute-Force: alle 25 moeglichen Verschiebungen\n");
  for (let shift = 1; shift <= 25; shift++) {
    const attempt = decrypt(text, shift);
    console.log(`Verschiebung ${shift.toString().padStart(2, " ")}: ${attempt}`);
  }
}

// Aufgabe 5.1 — Loesung
// ROT13 ist Caesar mit Verschiebung 13.
// Da 26 / 2 = 13: encrypt und decrypt sind identisch.
function rot13(text) {
  return encrypt(text, 13);
}

// Hauptprogramm (identisch mit caesar.js)
const command = process.argv[2];
const text = process.argv[3];
const shift = parseInt(process.argv[4]);

if (!command || !text) {
  console.log("Aufruf:");
  console.log("  node caesar-loesung.js encrypt     <text> <verschiebung>");
  console.log("  node caesar-loesung.js decrypt     <text> <verschiebung>");
  console.log("  node caesar-loesung.js brute-force <text>");
  console.log("  node caesar-loesung.js rot13       <text>");
  process.exit(1);
}

if (command === "encrypt") {
  const result = encrypt(text, shift);
  console.log(`Original:       ${text}`);
  console.log(`Verschiebung:   ${shift}`);
  console.log(`Verschluesselt: ${result}`);
} else if (command === "decrypt") {
  const result = decrypt(text, shift);
  console.log(`Verschluesselt: ${text}`);
  console.log(`Verschiebung:   ${shift}`);
  console.log(`Original:       ${result}`);
} else if (command === "brute-force") {
  bruteForce(text);
} else if (command === "rot13") {
  const result = rot13(text);
  console.log(`Original: ${text}`);
  console.log(`ROT13:    ${result}`);
  console.log("");
  console.log("ROT13 nochmal angewendet:");
  console.log(`ROT13:    ${rot13(result)}`);
}
