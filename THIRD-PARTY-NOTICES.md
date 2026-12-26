# Cudze składniki i usługi — FURKI v267 (podgląd)

## eSpeak NG — lektor „Komputerek” (w paczce)

- Pliki: `osiedle/vendor/espeak-ng/espeak-ng.js`, `osiedle/vendor/espeak-ng/espeak-ng.data`; tekst licencji: `osiedle/vendor/espeak-ng/COPYING` (GNU GPL, wersja 3); źródła, wersje i kroki: `osiedle/vendor/espeak-ng/SOURCE.md`, `osiedle/vendor/espeak-ng/trim.mjs`.
- Licencja: GPL-3.0-or-later (eSpeak NG); paczka npm `@echogarden/espeak-ng-emscripten@0.3.5` deklaruje GPL-3.0.
- Paczka (przypięta): https://registry.npmjs.org/@echogarden/espeak-ng-emscripten/-/espeak-ng-emscripten-0.3.5.tgz — integrity `sha512-Izbkm7NWccwb//RKgOp1/0k21StKN1DFIn+K7GU1XN7n6pmSi4bsk/0tYUsgQbysC4GVyrVompNmLInU/BFE+A==` (https://www.npmjs.com/package/@echogarden/espeak-ng-emscripten/v/0.3.5).
- Kompilacja Emscripten (wasm2js): https://github.com/echogarden-project/espeak-ng-emscripten — commit `ea36b43595facf07f1c5dc487b9f0de3340c1b5e` (gitHead paczki);
  kod źródłowy silnika (C): fork https://github.com/echogarden-project/espeak-ng (gałąź `fork`) na eSpeak NG https://github.com/espeak-ng/espeak-ng
  (który commit forka — w `osiedle/vendor/espeak-ng/SOURCE.md`).
- Zmiany (GPL-3.0 §5a; 19.12.2026): w `espeak-ng.data` tylko pliki czytane przez głos polski (`intonations`, `phondata`, `phonindex`, `phontab`,
  `pl_dict`, `lang/zlw/pl`); w `espeak-ng.js` nagłówek o zmianie, lista plików danych (`loadPackage`) przepisana pod mniejszy plik, a kilka
  literałów base64 segmentów pamięci rozciętych na dwa sklejane napisy (po sklejeniu ten sam napis). Poza tym kod silnika bajt w bajt z paczki;
  `osiedle/vendor/espeak-ng/trim.mjs` robi oba pliki z paczki (bajt w bajt).
- Użycie: osobny plik w osobnym wątku (Worker), wczytywany przy pierwszej czytanej linii radia.

## Czcionki (nie w paczce — strona pobiera je z Google Fonts)

- IBM Plex Mono, Inter, Space Grotesk: SIL Open Font License 1.1. Przeglądarka łączy się przy tym z fonts.googleapis.com i fonts.gstatic.com.

## Usługi sieciowe (nie w paczce)

- Radio na żywo: katalog stacji Radio Browser (de1.api.radio-browser.info) i strumienie stacji — w podglądzie domyślnie wyłączone
  (USTAWIENIA → RADIO NA ŻYWO); audycje należą do stacji.
- Gra przez sieć (WebRTC): publiczne serwery STUN stun:stun.cloudflare.com:3478, stun:stun.l.google.com:19302 — przy łączeniu widzą adres IP gracza;
  sama rozgrywka idzie bezpośrednio między przeglądarkami.
- Głos przeglądarki (tylko jawny wybór `?lektor=sys`): wyłącznie lokalny polski głos systemu; bez niego same napisy, nigdy głos sieciowy.
