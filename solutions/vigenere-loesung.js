// =============================================================================
// vigenere-loesung.js — MUSTERLOESUNG (nur fuer Lehrkraft)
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

function getKeyShift(key, i) {
  const keyChar = key[i % key.length].toUpperCase();
  return keyChar.charCodeAt(0) - 65;
}

function invertKey(key) {
  let inverted = "";
  for (let i = 0; i < key.length; i++) {
    const shift = getKeyShift(key, i);
    const invertedShift = (26 - shift) % 26;
    inverted += String.fromCharCode(invertedShift + 65);
  }
  return inverted;
}

function generateKeys(len, callback) {
  function generate(current) {
    if (current.length === len) {
      callback(current);
      return;
    }
    for (let i = 0; i < 26; i++) {
      generate(current + String.fromCharCode(65 + i));
    }
  }
  generate("");
}

// Aufgabe 2.1 — Loesung
// "keyIndex" wird nur bei Buchstaben erhoeht, damit Leerzeichen den Schluessel-
// rhythmus nicht verschieben.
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

// Aufgabe 3.1 — Loesung
// invertKey dreht jede Verschiebung um: +k wird zu +(26-k) = -k (mod 26).
function decrypt(text, key) {
  return encrypt(text, invertKey(key));
}

// Aufgabe 4.1 — Loesung
// Schleife von 1 bis maxKeyLength (einschliesslich).
function bruteForce(text, maxKeyLength) {
  console.log(`Vigenere Brute-Force: alle Schluessel bis Laenge ${maxKeyLength}\n`);
  for (let len = 1; len <= maxKeyLength; len++) {
    generateKeys(len, (key) => {
      const attempt = decrypt(text, key);
      console.log(`Schluessel "${key}": ${attempt}`);
    });
  }
}

// Hauptprogramm (identisch mit vigenere.js)
const command = process.argv[2];
const text = process.argv[3];
const keyOrLength = process.argv[4];

if (!command || !text) {
  console.log("Aufruf:");
  console.log("  node vigenere-loesung.js encrypt <text> <schluessel>");
  console.log("  node vigenere-loesung.js decrypt <text> <schluessel>");
  console.log("  node vigenere-loesung.js brute   <text> <max-laenge>");
  process.exit(1);
}

if (command === "encrypt") {
  const result = encrypt(text, keyOrLength);
  console.log(`Original:       ${text}`);
  console.log(`Schluessel:     ${keyOrLength}`);
  console.log(`Verschluesselt: ${result}`);
} else if (command === "decrypt") {
  const result = decrypt(text, keyOrLength);
  console.log(`Verschluesselt: ${text}`);
  console.log(`Schluessel:     ${keyOrLength}`);
  console.log(`Original:       ${result}`);
} else if (command === "brute") {
  const maxLen = parseInt(keyOrLength) || 3;
  bruteForce(text, maxLen);
}
