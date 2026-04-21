# Musterlösungen: Arbeitsblatt 1 — Netzwerke inspizieren

> **Hinweis:** Diese Datei ist nur für die Lehrkraft gedacht.
> Die genauen Ausgaben variieren je nach System und Netzwerkumgebung.
> Die Antworten beschreiben, was die Schüler*innen typischerweise sehen sollten.

---

## Block 1: Mein Gerät im Netzwerk

### Aufgabe 1.1 — `ip addr`

Typische Ausgabe im DevContainer:

```
1: lo: <LOOPBACK,UP,LOWER_UP> mtu 65536 ...
    inet 127.0.0.1/8 scope host lo
    inet6 ::1/128 scope host
2: eth0: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 ...
    inet 172.17.0.2/16 brd 172.17.255.255 scope global eth0
    inet6 fe80::...
```

**Erwartete Beobachtungen:**
- 2 Interfaces: `lo` (Loopback) und `eth0` (Docker-Netzwerk)
- Eigene IP: beginnt mit `172.17.x.x` (Docker-Standard) oder `172.x.x.x`
- Loopback: `127.0.0.1` unter `lo` sichtbar

### Aufgabe 1.2 — `ip -brief addr`

Kompaktere Darstellung, eine Zeile pro Interface:
```
lo               UNKNOWN        127.0.0.1/8 ::1/128
eth0             UP             172.17.0.2/16 fe80::...
```

**Unterschied:** Viel weniger Details, nur Status + IP auf einen Blick.

### Aufgabe 1.3 — `ip link`

Die MAC-Adresse ist die Zeile mit `link/ether aa:bb:cc:dd:ee:ff`.
Beim Loopback steht `link/loopback 00:00:00:00:00:00`.

---

## Block 2: Erreichbarkeit prüfen

### Aufgabe 2.1 — `ping -c 4 google.com`

Typische Ausgabe:
```
PING google.com (142.250.x.x): 56 data bytes
64 bytes from ...: icmp_seq=0 ttl=... time=15.3 ms
...
--- google.com ping statistics ---
4 packets transmitted, 4 received, 0% packet loss
rtt min/avg/max/mdev = 13.1/15.3/18.2/1.8 ms
```

**Erwartete Beobachtungen:**
- Latenz: typisch 10–50 ms (je nach Standort)
- Packet loss: 0% bei funktionierender Verbindung

### Aufgabe 2.2 — `ping -c 4 127.0.0.1`

Latenz ist extrem niedrig: < 0.1 ms, da kein echtes Netzwerk durchlaufen wird.
Das Paket geht nirgendwo hin — es bleibt im Betriebssystem.

**Lernpunkt:** Der Vergleich zeigt, dass echte Netzwerkkommunikation Zeit kostet.

### Aufgabe 2.3 — `traceroute google.com`

Typische Ausgabe:
```
 1  172.17.0.1   0.5 ms   (Docker-Gateway)
 2  192.168.x.1  2.1 ms   (lokaler Router)
 3  ...          8.3 ms   (ISP-Netz)
...
12  142.250.x.x  15.2 ms  (Google)
```

**`* * *` bedeutet:** Der Router antwortet nicht auf Traceroute-Anfragen
(aus Sicherheitsgründen blockiert). Das Paket kommt trotzdem durch.

---

## Block 3: DNS

### Aufgabe 3.1 — `nslookup google.com`

```
Server:    127.0.0.11     <- DNS-Server (Docker-intern)
Address:   127.0.0.11#53

Non-authoritative answer:
Name:    google.com
Address: 142.250.x.x     <- kann sich ändern (Load Balancing)
```

**DNS-Server:** Im DevContainer ist es `127.0.0.11` (Docker-intern-DNS).
Bei echter Maschine oft `192.168.x.1` (Router) oder `8.8.8.8`.

### Aufgabe 3.2 — `dig google.com`

Im `ANSWER SECTION`:
```
google.com.    300    IN    A    142.250.x.x
```

**TTL (Time To Live):** Wie lange (in Sekunden) der DNS-Eintrag gecacht werden darf.
Hier 300 Sekunden = 5 Minuten. Danach muss neu abgefragt werden.

### Aufgabe 3.3 — `host 8.8.8.8`

```
8.8.8.8.in-addr.arpa domain name pointer dns.google.
```

`8.8.8.8` gehört zu Google und wird als `dns.google` zurückgegeben.

### Aufgabe 3.4 — Nicht existierende Domain

```
** server can't find diese-domain-existiert-nicht-xyz123.com: NXDOMAIN
```

**NXDOMAIN** = "Non-Existent Domain". Webseiten sind ohne DNS nicht erreichbar —
der Browser wüsste nicht, welche IP er ansteuern soll.

---

## Block 4: Ports und Dienste

### Aufgabe 4.1 — `ss -tulnp`

Im DevContainer sind meist keine oder sehr wenige Ports offen:
```
Netid  State   Local Address:Port
udp    UNCONN  0.0.0.0:68         (DHCP-Client)
```

**Lernpunkt:** Ein frisches System hat kaum offene Ports — das ist sicherer.
Ein Server hingegen hat viele (80, 443, 22...).

### Aufgabe 4.2 — `nmap localhost`

```
PORT   STATE  SERVICE
...
```

Im leeren Container: kaum offene Ports.

**Wichtiger Hinweis für Schüler:** `nmap` auf fremde Systeme ist ohne Erlaubnis
illegal (§ 202c StGB in Deutschland).

### Aufgabe 4.3 — `nmap -sV localhost`

Zeigt zusätzlich Versionsnummern der Dienste. Nützlich für Administratoren
und Sicherheitsanalysen.

---

## Block 5: HTTP

### Aufgabe 5.1 — `curl -I https://example.com`

```
HTTP/2 200
content-type: text/html; charset=UTF-8
server: ECS (...)
...
```

- Statuscode: `200 OK`
- Content-Type: `text/html`
- Server: oft `nginx`, `apache` oder cloudbasiert

### Aufgabe 5.2 — `curl https://example.com`

HTML-Quellcode wird ausgegeben. Schüler sollten Tags wie `<html>`, `<body>`,
`<h1>` erkennen und mit dem verknüpfen, was der Browser daraus macht.

### Aufgabe 5.3 — `curl -I http://google.com`

```
HTTP/1.1 301 Moved Permanently
Location: https://www.google.com/
```

**Erklärung:** Google leitet alle HTTP-Anfragen auf HTTPS um (301 = permanente
Weiterleitung). Dazu kommt noch eine Weiterleitung von `google.com` zu
`www.google.com`.

### Aufgabe 5.4 — `curl -L -I http://google.com`

Zeigt alle Weiterleitungsschritte:
1. `http://google.com` → `https://www.google.com/` (301)
2. `https://www.google.com/` → `200 OK`

### Aufgabe 5.5 — Nicht existierende Seite

```
HTTP/2 404
```

**404 Not Found** — die Seite existiert nicht auf dem Server.

---

## Block 6: Routing

### Aufgabe 6.1 — `ip route`

```
default via 172.17.0.1 dev eth0
172.17.0.0/16 dev eth0 proto kernel scope link src 172.17.0.2
```

- **Default Gateway:** `172.17.0.1` (der Docker-Host)
- Alle Pakete, die nicht im lokalen Netz (`172.17.x.x`) sind, gehen an das Gateway.

### Aufgabe 6.2 — `ip route get 8.8.8.8`

```
8.8.8.8 via 172.17.0.1 dev eth0 src 172.17.0.2
```

Das Paket würde über `172.17.0.1` (Gateway) durch `eth0` geschickt.

### Aufgabe 6.3 — Vergleich traceroute und Gateway

Der **erste Hop** in `traceroute google.com` sollte identisch mit dem
Default Gateway aus `ip route` sein (`172.17.0.1`).

**Lernpunkt:** Jedes Paket verlässt zuerst das lokale Netz über das Gateway —
daher ist der erste Schritt immer der eigene Router.

---

## Bonusaufgaben

### Bonus 3 — `whois 93.184.216.34`

`93.184.216.34` gehört zu **IANA** / Internet Assigned Numbers Authority
und wird von `example.com` (IANA-Verwaltung) genutzt.
Der Server steht in den **USA**.
