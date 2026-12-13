# TimTools

[TimTools öffnen](https://timj0212.github.io/personal-apps/)

Statische Website ohne Build-Schritt. `index.html` öffnet die Übersicht.
Direktlinks: `#zahlen`, `#reaktion`, `#schaetzen`, `#prozent`, `#tippen` und `#kopfrechnen`.

## Lokal starten

Im Projektordner `python -m http.server 8000 --bind 127.0.0.1` ausführen und
<http://127.0.0.1:8000> öffnen.

## Veröffentlichen

GitHub Pages veröffentlicht das Stammverzeichnis des Branches `main` bei jedem
Push auf `origin`. Die Datei `.nojekyll` deaktiviert die Jekyll-Verarbeitung.
Damit die Website unter `/personal-apps/` funktioniert, sind alle lokalen
Dateien relativ verlinkt.

Die Website lädt die Schrift lokal. Rechenarten, Zahlenraum und Farbschema
werden im Browser gespeichert. Der Trainingsstand gilt bis zum Toolwechsel, Neustart oder Neuladen.
