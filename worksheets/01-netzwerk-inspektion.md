# Arbeitsblatt 1: Netzwerke inspizieren

> **Lernziele:** Du lernst, wie du mit der Kommandozeile dein Netzwerk analysieren,
> Verbindungen prüfen und Dienste untersuchen kannst.

---

## Bevor du loslegst

Öffne ein Terminal (in VS Code: `Strg + J` oder über das Menü `Terminal > New Terminal`).

Teste kurz, ob alles funktioniert:

```bash
echo "Hallo Netzwerk!"
```

Du solltest `Hallo Netzwerk!` als Ausgabe sehen.

---

## Block 1: Mein Gerät im Netzwerk

### Hintergrund

Jedes Gerät in einem Netzwerk hat eine **IP-Adresse** — eine eindeutige Nummer,
die es identifiziert. Es gibt zwei Versionen:

- **IPv4:** `192.168.1.42` — 4 Zahlen, je 0–255, durch Punkte getrennt
- **IPv6:** `fe80::1` — neueres Format, viel mehr mögliche Adressen

Eine besondere Adresse ist die **Loopback-Adresse** `127.0.0.1` (auch `localhost`):
Sie zeigt immer auf das eigene Gerät — hilfreich zum Testen.

Ein Gerät kann mehrere **Netzwerkschnittstellen** (Interfaces) haben:
- `lo` — Loopback (nur intern)
- `eth0` / `ens...` — Kabelverbindung
- `wlan0` / `wlp...` — WLAN

### Aufgaben

**Aufgabe 1.1** — Zeige alle Netzwerkschnittstellen und ihre IP-Adressen an:

```bash
ip addr
```

> Kurzform: `ip a`

**Beobachte:**
- Wie viele Interfaces siehst du?
- Welche IP-Adresse hat dein Gerät?
- Findest du die Loopback-Adresse `127.0.0.1`?

---

**Aufgabe 1.2** — Zeige nur eine kompakte Übersicht:

```bash
ip -brief addr
```

> Welcher Unterschied fällt dir zur vorherigen Ausgabe auf?

---

**Aufgabe 1.3** — Zeige die MAC-Adresse deines Netzwerkinterfaces:

```bash
ip link
```

> Die MAC-Adresse ist die **Hardware-Adresse** deiner Netzwerkkarte.
> Sie sieht so aus: `aa:bb:cc:dd:ee:ff`
> Im Gegensatz zur IP-Adresse kann sie nicht einfach geändert werden.

---

## Block 2: Erreichbarkeit prüfen

### Hintergrund

Mit **Ping** kannst du prüfen, ob ein anderes Gerät oder ein Server erreichbar ist.
Dein Rechner schickt kleine Pakete (ICMP Echo Request) und wartet auf Antwort.
Die Zeit, die das dauert, heißt **Latenz** (in Millisekunden, ms).

### Aufgaben

**Aufgabe 2.1** — Pinge einen bekannten Server an:

```bash
ping -c 4 google.com
```

> `-c 4` bedeutet: sende genau 4 Pakete, dann stopp.
> Ohne `-c` läuft ping endlos (stoppen mit `Strg + C`).

**Beobachte:**
- Wie hoch ist die Latenz (time=...)?
- Gehen alle 4 Pakete durch (0% packet loss)?

---

**Aufgabe 2.2** — Pinge die Loopback-Adresse an:

```bash
ping -c 4 127.0.0.1
```

> Was fällt dir bei der Latenz im Vergleich zu Aufgabe 2.1 auf? Warum?

---

**Aufgabe 2.3** — Verfolge den Weg eines Pakets durch das Internet:

```bash
traceroute google.com
```

> Jede Zeile ist ein **Router** (sogenannter "Hop"), über den das Paket reist.
> Die Zahlen sind die Latenzzeiten zu diesem Router.

**Beobachte:**
- Wie viele Hops braucht das Paket bis zu Google?
- Was bedeuten `* * *` in manchen Zeilen?

---

## Block 3: DNS — Namen statt Nummern

### Hintergrund

Menschen merken sich Namen wie `google.com` besser als IP-Adressen wie `142.250.185.46`.
Das **Domain Name System (DNS)** ist das "Telefonbuch des Internets":
Es übersetzt Domainnamen in IP-Adressen — und umgekehrt.

Ohne DNS müsste man jede Webseite mit ihrer IP-Adresse aufrufen.

### Aufgaben

**Aufgabe 3.1** — Löse einen Domainnamen in eine IP-Adresse auf:

```bash
nslookup google.com
```

**Beobachte:**
- Welche IP-Adresse hat `google.com`?
- Was ist der "Server" ganz oben in der Ausgabe? Das ist dein DNS-Server.

---

**Aufgabe 3.2** — Detailliertere DNS-Abfrage mit `dig`:

```bash
dig google.com
```

**Beobachte:**
- Findest du den Abschnitt `ANSWER SECTION`?
- Was bedeutet der Wert `TTL` (Time To Live)?

---

**Aufgabe 3.3** — Reverse-Lookup: IP → Name

```bash
host 8.8.8.8
```

> `8.8.8.8` ist der öffentliche DNS-Server von Google.
> Wem gehört diese IP-Adresse laut Reverse-Lookup?

---

**Aufgabe 3.4** — Was passiert, wenn DNS nicht funktioniert?

```bash
nslookup diese-domain-existiert-nicht-xyz123.com
```

> Welche Fehlermeldung erscheint? Was bedeutet das für die Erreichbarkeit einer Webseite?

---

## Block 4: Ports und Dienste

### Hintergrund

Ein Server kann viele verschiedene Dienste gleichzeitig anbieten.
**Ports** sind wie Türnummern eines Gebäudes — jeder Dienst hat seine eigene.

Bekannte Standard-Ports:
| Port | Dienst |
|------|--------|
| 80   | HTTP (unverschlüsselt) |
| 443  | HTTPS (verschlüsselt) |
| 22   | SSH (Fernzugriff) |
| 53   | DNS |
| 25   | E-Mail (SMTP) |

### Aufgaben

**Aufgabe 4.1** — Zeige alle offenen Ports auf deinem System:

```bash
ss -tulnp
```

> Bedeutung der Optionen:
> - `-t` TCP-Verbindungen
> - `-u` UDP-Verbindungen
> - `-l` nur lauschende (listening) Ports
> - `-n` Portnummern statt Namen anzeigen
> - `-p` zugehörige Programme anzeigen

**Beobachte:**
- Welche Ports sind offen?
- Welche Programme lauschen auf diesen Ports?

---

**Aufgabe 4.2** — Scanne die offenen Ports auf deinem eigenen Gerät:

```bash
nmap localhost
```

> `nmap` ist ein professionelles Werkzeug zur Netzwerkanalyse.
> **Wichtig:** Scanne niemals Systeme ohne ausdrückliche Erlaubnis!

---

**Aufgabe 4.3** — Scanne mit mehr Details:

```bash
nmap -sV localhost
```

> `-sV` versucht, die Version der laufenden Dienste zu erkennen.

---

## Block 5: HTTP — Kommunikation mit Webservern

### Hintergrund

Wenn du eine Webseite öffnest, schickt dein Browser eine **HTTP-Anfrage** an den Server.
Der Server antwortet mit einem **Statuscode** und den Inhalten.

Wichtige Statuscodes:
| Code | Bedeutung |
|------|-----------|
| 200  | OK — Anfrage erfolgreich |
| 301/302 | Weiterleitung |
| 404  | Not Found — Seite nicht gefunden |
| 500  | Internal Server Error — Serverfehler |

`curl` ist ein Kommandozeilentool, das HTTP-Anfragen sendet — wie ein Browser, aber im Terminal.

### Aufgaben

**Aufgabe 5.1** — Hole nur die HTTP-Header (ohne Inhalt):

```bash
curl -I https://example.com
```

**Beobachte:**
- Welcher Statuscode wird zurückgegeben?
- Welchen `Content-Type` hat die Seite?
- Siehst du einen `Server`-Header? Was sagt er dir?

---

**Aufgabe 5.2** — Hole den vollständigen HTML-Inhalt der Seite:

```bash
curl https://example.com
```

> Das ist der HTML-Quellcode — genau das, was dein Browser normalerweise
> unsichtbar verarbeitet und dann als formatierte Seite anzeigt.

---

**Aufgabe 5.3** — Beobachte eine Weiterleitung:

```bash
curl -I http://google.com
```

> Achte auf den Statuscode und den `Location`-Header.
> Was passiert, wenn du `http://` statt `https://` verwendest?

---

**Aufgabe 5.4** — Folge Weiterleitungen automatisch:

```bash
curl -L -I http://google.com
```

> `-L` bedeutet: folge Weiterleitungen automatisch.
> Wie viele Weiterleitungen finden statt, bis du die finale Seite erreichst?

---

**Aufgabe 5.5** — Rufe eine nicht existierende Seite ab:

```bash
curl -I https://example.com/diese-seite-gibt-es-nicht
```

> Welchen Statuscode bekommst du?

---

## Block 6: Routing — Wie Pakete ihren Weg finden

### Hintergrund

Wenn dein Computer ein Datenpaket verschickt, muss er wissen, wohin es soll.
Die **Routing-Tabelle** enthält Regeln, welche Pakete wohin weitergeleitet werden.

Das wichtigste Konzept: das **Default Gateway** — der Router, an den alle Pakete
gehen, die nicht im lokalen Netz sind. Meist die Adresse deines Heimrouters.

### Aufgaben

**Aufgabe 6.1** — Zeige die Routing-Tabelle an:

```bash
ip route
```

**Beobachte:**
- Findest du die Zeile mit `default via ...`? Das ist dein Default Gateway.
- Welche IP-Adresse hat dein Gateway?

---

**Aufgabe 6.2** — Zeige die Route zu einem bestimmten Ziel:

```bash
ip route get 8.8.8.8
```

> Über welchen Weg (Interface, Gateway) würde ein Paket zu `8.8.8.8` geschickt?

---

**Aufgabe 6.3** — Kombiniere Wissen aus Block 2 und 6:

Führe erneut `traceroute google.com` aus und vergleiche den ersten Hop mit
der Gateway-Adresse aus Aufgabe 6.1.

> Was stellst du fest?

---

## Zusammenfassung

Du hast folgende Werkzeuge kennengelernt:

| Befehl | Was er macht |
|--------|-------------|
| `ip addr` | Eigene IP-Adressen und Interfaces anzeigen |
| `ip link` | MAC-Adressen anzeigen |
| `ip route` | Routing-Tabelle anzeigen |
| `ping` | Erreichbarkeit und Latenz prüfen |
| `traceroute` | Weg eines Pakets durch das Netz verfolgen |
| `nslookup` | Domain in IP-Adresse auflösen |
| `dig` | Detaillierte DNS-Abfragen |
| `host` | IP-Adresse in Domain auflösen |
| `ss` | Offene Ports und aktive Verbindungen anzeigen |
| `nmap` | Ports eines Systems scannen |
| `curl` | HTTP-Anfragen senden und Antworten analysieren |

---

## Bonusaufgaben

**Bonus 1** — Finde heraus, welche IP-Adresse die Webseite deiner Schule hat:

```bash
nslookup <domain-deiner-schule>
```

**Bonus 2** — Wie viele Hops braucht ein Paket von hier bis nach Japan?

```bash
traceroute -m 30 yahoo.co.jp
```

**Bonus 3** — Finde heraus, wem eine IP-Adresse gehört:

```bash
whois 93.184.216.34
```

> `93.184.216.34` ist die IP-Adresse von `example.com`.
> In welchem Land steht dieser Server?
