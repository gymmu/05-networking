# Musterlösungen: Arbeitsblatt 1 — Netzwerke inspizieren

> **Hinweis:** Diese Datei ist nur für die Lehrkraft gedacht.
> Die genauen Ausgaben variieren je nach System und Netzwerkumgebung.
> Die Antworten beschreiben, was die Schüler*innen typischerweise sehen sollten.

---

## Block 1: Mein Gerät im Netzwerk

### Aufgabe 1.1 — `ip addr`

Typische Ausgabe im DevContainer:

```
1: lo: <LOOPBACK,UP,LOWER_UP> mtu 65536
    link/loopback 00:00:00:00:00:00
    inet 127.0.0.1/8 scope host lo
    inet6 ::1/128 scope host

2: eth0: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500
    link/ether aa:bb:cc:dd:ee:ff
    inet 172.17.0.2/16 brd 172.17.255.255 scope global eth0
    inet6 fe80::1/64 scope link
```

**Erwartete Antworten:**
- 2 Interfaces: `lo` (Loopback) und `eth0` (Docker-Netzwerk)
- `127.0.0.1` steht unter dem Interface `lo`
- Die eigene IP beginnt mit `172.17.` (Docker-Standard-Netzwerk)

### Aufgabe 1.2 — `ip -brief addr`

```
lo               UNKNOWN        127.0.0.1/8 ::1/128
eth0             UP             172.17.0.2/16 fe80::1/64
```

**`UP` bei `eth0`** bedeutet: das Interface ist aktiv und verbunden.
`UNKNOWN` bei `lo` ist normal — der Loopback hat technisch keinen echten "Link".

### Aufgabe 1.3 — `ip link`

Die MAC-Adresse des Loopback-Interfaces ist `00:00:00:00:00:00`.

**Was fällt auf:** Alle Nullen — der Loopback ist kein echtes Hardware-Interface,
daher hat er keine echte MAC-Adresse. Das ist ein Sonderfall.

---

## Block 2: Erreichbarkeit prüfen

### Aufgabe 2.1 — `ping -c 4 google.com`

Typische Ausgabe:
```
PING google.com (142.250.74.46) 56(84) bytes of data.
64 bytes from fra16s55-in-f14.1e100.net: icmp_seq=1 ttl=116 time=14.3 ms
...
4 packets transmitted, 4 received, 0% packet loss
rtt min/avg/max/mdev = 13.8/14.3/14.9/0.4 ms
```

**Erwartete Werte:**
- Latenz: 10–50 ms je nach Standort und Tageszeit
- Packet loss: 0% bei funktionierender Verbindung

### Aufgabe 2.2 — `ping -c 4 127.0.0.1`

Latenz unter 0.1 ms. Das Paket verlässt das Betriebssystem nie —
kein Kabel, kein Router, kein Internet wird beansprucht.

**Was der Vergleich zeigt:** Jedes Stück echtes Netzwerk kostet Zeit.
Die Reise zu Google (10–50 ms) setzt sich zusammen aus Signallaufzeit,
Router-Verarbeitungszeit und physischen Kabellängen.

### Aufgabe 2.3 — `traceroute google.com`

Typische Ausgabe:
```
 1  172.17.0.1       0.4 ms  ← Docker-Gateway
 2  192.168.1.1      2.1 ms  ← lokaler Router
 3  10.x.x.x         8.3 ms  ← ISP-Netz
 4  * * *                    ← keine Antwort
 5  209.85.x.x      12.1 ms  ← Google-Backbone
12  142.250.74.46   14.5 ms  ← Ziel
```

**Erwartete Antworten:**
- Anzahl Hops: typisch 10–15
- Latenz steigt mit jedem Hop an — weil das Signal mehr Strecke zurücklegt
- Der erste Hop ist identisch mit dem Default Gateway aus `ip route`

---

## Block 3: DNS

### Aufgabe 3.1 — `nslookup google.com`

```
Server:         127.0.0.11
Address:        127.0.0.11#53

Non-authoritative answer:
Name:    google.com
Address: 142.250.74.46
```

**Zum Vergleich mit Aufgabe 2.1:** Die IP sollte gleich oder sehr ähnlich sein —
gelegentlich weicht sie ab (verschiedene Google-Server für Load Balancing).

### Aufgabe 3.2 — `dig google.com`

```
;; ANSWER SECTION:
google.com.     300    IN    A    142.250.74.46
```

**Zweimalige Ausführung:** Die IP kann sich ändern, da Google viele Server weltweit
betreibt. Innerhalb der TTL-Zeit (300 Sek.) bleibt die gecachte Antwort gleich.

### Aufgabe 3.3 — `host 8.8.8.8` und `host 1.1.1.1`

```
8.8.8.8.in-addr.arpa domain name pointer dns.google.
1.1.1.1.in-addr.arpa domain name pointer one.one.one.one.
```

`1.1.1.1` gehört zu **Cloudflare** — einem großen CDN- und DNS-Anbieter.

### Aufgabe 3.4 — Nicht existierende Domain

```
** server can't find diese-domain-existiert-nicht-xyz123.com: NXDOMAIN
```

**Was im Browser passiert:** Die Seite kann nicht geöffnet werden.
Der Browser zeigt eine Fehlermeldung wie "Die Website kann nicht erreicht werden"
oder "DNS_PROBE_FINISHED_NXDOMAIN".

---

## Block 4: Ports und Dienste

### Aufgabe 4.1 — `ss -tulnp`

Im DevContainer typisch:
```
Netid  State    Local Address:Port
udp    UNCONN   0.0.0.0:68
```

Wenige oder keine offenen Ports — ein frischer Container ohne gestartete Dienste.

**Pädagogischer Hinweis:** Sinnvoll zu kontrastieren: auf einem echten Webserver
stehen hier `0.0.0.0:80` und `0.0.0.0:443`.

### Aufgabe 4.2 — `nmap localhost`

Ergebnis im leeren Container: kaum Ports offen.
Wenn SSH läuft, erscheint `22/tcp open ssh`.

**Rechtshinweis:** § 202c StGB — im Unterricht unbedingt erwähnen.

### Aufgabe 4.3 — `nmap -sV localhost`

Zeigt z.B.:
```
22/tcp open  ssh  OpenSSH 8.9p1 Ubuntu 3ubuntu0.6 (Ubuntu Linux; protocol 2.0)
```

Version gibt Auskunft über bekannte Sicherheitslücken (CVEs).

---

## Block 5: Routing

### Aufgabe 5.1 — `ip route`

```
default via 172.17.0.1 dev eth0
172.17.0.0/16 dev eth0 proto kernel scope link src 172.17.0.2
```

**Erwartete Antworten:**
- Default Gateway: `172.17.0.1`
- Direkt verschickt werden Pakete in den Bereich `172.17.x.x` (lokales Docker-Netz)

### Aufgabe 5.2 — `ip route get 8.8.8.8` + Vergleich mit traceroute

```
8.8.8.8 via 172.17.0.1 dev eth0 src 172.17.0.2
```

**Was sie feststellen:** Der erste Hop in `traceroute` (`172.17.0.1`) ist identisch
mit dem Default Gateway. Das Routing-System und die Realität stimmen überein.

### Aufgabe 5.3 — `whois 93.184.216.34` und `whois 8.8.8.8`

**93.184.216.34 (example.com):**
- OrgName: `Internet Assigned Numbers Authority` (IANA)
- Country: `US`

**8.8.8.8:**
- OrgName: `Google LLC`
- Country: `US`
