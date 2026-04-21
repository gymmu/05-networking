# Musterlösungen: Arbeitsblatt 2 — HTTP und APIs

> **Hinweis:** Diese Datei ist nur für die Lehrkraft gedacht.
> JSONPlaceholder gibt immer gleiche Musterantworten zurück — die Ausgaben
> sind daher sehr vorhersagbar und gut für Vergleiche geeignet.

---

## Block 1: GET — Daten abrufen

### Aufgabe 1.1 — Beitrag 1 und Beitrag 5

Beitrag 1:
```json
{
  "userId": 1,
  "id": 1,
  "title": "sunt aut facere repellat provident occaecati excepturi optio reprehenderit",
  "body": "quia et suscipit\nsuscipit recusandae consequuntur ..."
}
```

Beitrag 5 (`curl https://jsonplaceholder.typicode.com/posts/5`):
```json
{
  "userId": 1,
  "id": 5,
  "title": "nesciunt quas odio",
  "body": "repudiandae veniam quaerat sunt sed\nalias aut fugiat ..."
}
```

**Warum die Server die `id` vergeben:** Wenn mehrere Clients gleichzeitig neue
Datensätze anlegen, könnte es sonst zu doppelten IDs kommen. Der Server kann
dies zentral verwalten und sicherstellen, dass IDs eindeutig sind.

### Aufgabe 1.2 — Alle 100 Beiträge

Es werden genau 100 Beiträge zurückgegeben (id 1–100).
Die Ausgabe ist lang — gute Gelegenheit, `curl ... | head -40` zu zeigen.

### Aufgabe 1.3 — Filtern nach userId

Nutzer 1 hat 10 Beiträge (id 1–10). Nutzer 2 ebenfalls 10 (id 11–20).
Alle 10 Nutzer haben je exakt 10 Beiträge — JSONPlaceholder ist symmetrisch aufgebaut.

### Aufgabe 1.4 — Header mit `-I`

```
HTTP/2 200
date: ...
content-type: application/json; charset=utf-8
content-length: 292
cache-control: max-age=43200
```

- Statuscode: `200 OK`
- `content-type: application/json` — kein HTML wie bei Webseiten, sondern
  maschinenlesbares JSON. Webbrowser würden das als Text anzeigen, JavaScript-Code
  würde es parsen und weiterverarbeiten.

### Aufgabe 1.5 — 404

`curl https://jsonplaceholder.typicode.com/posts/9999` (ohne `-I`) gibt zurück:
```
{}
```
Ein leeres JSON-Objekt. Der Statuscode ist trotzdem `404` — der Body gibt hier
keinen zusätzlichen Hinweis. In echten APIs stehen dort oft Fehlerbeschreibungen
wie `{"error": "Post not found"}`.

---

## Block 2: POST — Daten erstellen

### Aufgabe 2.1 — Neuen Beitrag erstellen

```json
{
  "title": "Mein Testbeitrag",
  "body": "Das ist der Inhalt.",
  "userId": 1,
  "id": 101
}
```

JSONPlaceholder gibt immer `id: 101` zurück (da die Testdaten mit id 100 enden).

**Warum der Server die `id` vergibt:** Zentrales Management, keine Konflikte
bei gleichzeitigen Anfragen mehrerer Clients (Race Conditions).

### Aufgabe 2.2 — Statuscode 201

`201 Created` vs. `200 OK`:
- `200` bedeutet nur "es ist gut gegangen".
- `201` ist präziser: "Es wurde etwas Neues angelegt."
- Das ermöglicht Clients, ohne den Body zu lesen zu erkennen, was passiert ist.

---

## Block 3: PUT — Daten ersetzen

### Aufgabe 3.1 — Body-Feld weglassen

```bash
curl -X PUT https://jsonplaceholder.typicode.com/posts/1 \
  -H "Content-Type: application/json" \
  -d '{"id": 1, "title": "Nur Titel", "userId": 1}'
```

Antwort:
```json
{
  "id": 1,
  "title": "Nur Titel",
  "userId": 1
}
```

Das Feld `body` fehlt in der Antwort — bei `PUT` wird der Datensatz vollständig
**ersetzt**, nicht nur aktualisiert. Fehlende Felder werden gelöscht.

### Aufgabe 3.2 — POST vs. PUT

| | POST | PUT |
|---|------|-----|
| URL | `/posts` (Sammlung) | `/posts/1` (bestimmter Datensatz) |
| Wirkung | Neu erstellen | Vollständig ersetzen |
| Statuscode | 201 Created | 200 OK |
| id | Wird vom Server vergeben | Muss mitgeschickt werden |

**Wann welches:** POST für neue Datensätze, PUT wenn ein bestehender komplett
überschrieben werden soll (z.B. ein Profil neu speichern).

---

## Block 4: DELETE — Daten löschen

### Aufgabe 4.1 — Nach dem Löschen abrufen

```bash
curl https://jsonplaceholder.typicode.com/posts/1
```

Gibt weiterhin den Beitrag zurück — JSONPlaceholder speichert keine echten
Änderungen. In einer echten API würde `404` kommen.

**Pädagogischer Hinweis:** Guter Zeitpunkt, um über die Zustandslosigkeit
von HTTP zu sprechen: jede Anfrage ist unabhängig, der Server "merkt" sich nichts
zwischen Anfragen (außer er speichert es in einer Datenbank).

### Aufgabe 4.2 — Statuscode-Tabelle (ausgefüllt)

| Methode | Statuscode | Bedeutung |
|---------|------------|-----------|
| GET | 200 | Erfolgreich abgerufen |
| POST | 201 | Neu erstellt |
| PUT | 200 | Erfolgreich ersetzt |
| DELETE | 200 | Erfolgreich gelöscht |

---

## Block 5: Verbindung zu Arbeitsblatt 1

### Aufgabe 5.1 — DNS von JSONPlaceholder

```
jsonplaceholder.typicode.com → 104.21.x.x (Cloudflare-IP)
```

Die IP gehört zu Cloudflare — JSONPlaceholder läuft hinter einem CDN.

### Aufgabe 5.2 — Port bei HTTP

Standard-Port für HTTP (unverschlüsselt): `80`

### Aufgabe 5.3 — Warum HTTPS bei APIs

Bei HTTP (unverschlüsselt) könnte ein Angreifer im selben Netzwerk
(z.B. öffentliches WLAN) den gesamten Traffic mitlesen — inklusive
API-Schlüssel, Passwörter oder persönliche Daten in POST-Requests.
HTTPS verschlüsselt die Verbindung end-to-end, sodass nur Client und Server
den Inhalt lesen können.
