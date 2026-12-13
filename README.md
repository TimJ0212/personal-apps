# TimTools – tools.timjungk.de

Statische Website ohne Build-Schritt. `index.html` öffnet den Kopfrechentrainer.

## Lokal starten

Im Projektordner `python -m http.server 8000 --bind 127.0.0.1` ausführen und
<http://127.0.0.1:8000> öffnen.

## Veröffentlichen

1. `index.html`, `style.css`, `app.js`, `logo.svg`, `manrope-latin-wght-normal.woff2`
   und die zugehörige Schriftlizenz `LICENSE` in das öffentliche Verzeichnis
   des Webhosters hochladen.
2. `tools.timjungk.de` beim Hoster als Domain für dieses Verzeichnis hinterlegen.
3. Beim DNS-Anbieter für `timjungk.de` den Eintrag `tools` auf das vom Hoster
   angegebene Ziel setzen (CNAME für einen Hostnamen oder A/AAAA für IP-Adressen).
4. HTTPS für die Subdomain aktivieren und `https://tools.timjungk.de` aufrufen.

Die Website lädt die Schrift lokal. Rechenarten, Zahlenraum und Farbschema
werden im Browser gespeichert. Der Trainingsstand gilt bis zum Neustart oder Neuladen.
