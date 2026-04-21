// =============================================================================
// xor-loesung.js — MUSTERLOESUNG (nur fuer Lehrkraft)
// =============================================================================

function getByte(key, i) {
  return key.charCodeAt(i % key.length);
}

function hexToBytes(hexString) {
  return hexString.split(" ").map(h => parseInt(h, 16));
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

// Aufgabe 5.1 — Loesung
// Der XOR-Operator in JavaScript ist "^".
// textByte ^ keyByte verknuepft die beiden Bytes bitweise.
function encrypt(text, key) {
  let result = [];
  for (let i = 0; i < text.length; i++) {
    const textByte = text.charCodeAt(i);
    const keyByte = getByte(key, i);
    result.push(textByte ^ keyByte);
  }
  return result.map(b => b.toString(16).padStart(2, "0")).join(" ");
}

// Aufgabe 5.2 — Loesung
// XOR ist selbstinvers: a ^ k ^ k = a.
// hexToBytes wandelt den Hex-String in ein Byte-Array um, dann XOR-verknuepfen.
function decrypt(hexText, key) {
  const bytes = hexToBytes(hexText);
  return bytes.map((b, i) => String.fromCharCode(b ^ getByte(key, i))).join("");
}

// Aufgabe 5.3 — Loesung
// Identisch zu Vigenere-bruteForce, aber mit decrypt (XOR) statt Vigenere-decrypt.
function bruteForce(hexText, maxKeyLength) {
  console.log(`XOR Brute-Force: alle Schluessel bis Laenge ${maxKeyLength}\n`);
  for (let len = 1; len <= maxKeyLength; len++) {
    generateKeys(len, (key) => {
      const attempt = decrypt(hexText, key);
      console.log(`Schluessel "${key}": ${attempt}`);
    });
  }
}

// Hauptprogramm (identisch mit xor.js)
const command = process.argv[2];
const text = process.argv[3];
const keyOrLength = process.argv[4];

if (!command || !text) {
  console.log("Aufruf:");
  console.log("  node xor-loesung.js encrypt <text> <schluessel>");
  console.log("  node xor-loesung.js decrypt <hex>  <schluessel>");
  console.log("  node xor-loesung.js brute   <hex>  <max-laenge>");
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
