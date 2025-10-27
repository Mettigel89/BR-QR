# Bereitstellungsraum (QR real lib bootstrap)

- Diese Version lädt **die echte QR-Bibliothek** `qrcodejs@1.0.0` bevorzugt von UNPKG, jsDelivr, oder cdnjs und
  cached sie per Service Worker **für Offline-Betrieb** (nach dem ersten Laden).
- Fällt die Online-Ladung aus, erzeugt `qrcode.placeholder.js` einen Platzhalter (nicht scannbar), damit UI nicht bricht.

## Pfade
- `assets/js/qrcode.bootstrap.js` – Loader der echten Bibliothek (mit Fallback)
- `assets/js/qrcode.placeholder.js` – Platzhalter zur Not
- `service-worker.js` – Caching von App-Shell + Vendor-CDNs
- `manifest.webmanifest` – PWA-Manifest

## Nutzung
Binde im HTML **nur** `assets/js/qrcode.bootstrap.js` ein (bereits automatisch eingefügt).
Danach kann wie gewohnt `new QRCode(...)` verwendet werden.

### Lizenzhinweis
Die echte QR-Bibliothek stammt aus: https://github.com/davidshimjs/qrcodejs (MIT-Lizenz).
Bitte beachte die MIT-Lizenz des Originalprojekts in deinem Repo/Impressum.
