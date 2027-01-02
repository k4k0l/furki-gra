# Cudze składniki i usługi — FURKI v283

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

## Czcionki (w paczce, `osiedle/fonts/`)

- IBM Plex Mono, Inter, Space Grotesk: SIL Open Font License 1.1 — pliki woff2 bez zmian z paczek npm Fontsource
  (wersje, integrity i SHA-256 w `osiedle/fonts/SOURCE.md`), tekst licencji przy każdym kroju: `osiedle/fonts/OFL-*.txt`.

## Usługi sieciowe (nie w paczce)

- Radio na żywo: katalog stacji Radio Browser (de1.api.radio-browser.info) i strumienie stacji — w tej kopii domyślnie wyłączone
  (USTAWIENIA → RADIO NA ŻYWO); audycje należą do stacji.
- Gra przez sieć (WebRTC): publiczne serwery STUN stun:stun.cloudflare.com:3478, stun:stun.l.google.com:19302 — przy łączeniu widzą adres IP gracza;
  sama rozgrywka idzie bezpośrednio między przeglądarkami.
- Głos przeglądarki (tylko jawny wybór `?lektor=sys`): wyłącznie lokalny polski głos systemu; bez niego same napisy, nigdy głos sieciowy.
- Mistrz gry „model”: tylko gdy gospodarz sam wpisze adres modelu (Chat Completions); domyślnie automat, bez sieci.

## Treści

- Suchary wujka: tylko własne (napisane dla gry, ta sama licencja co kod gry).
- Woda: własny kod inspirowany opisem shadera „perlin-procedural-water” (godotshaders.com) — bez kopiowania jego kodu.
- Grafika i dźwięk: rysowane i syntezowane w kodzie gry (bez cudzych plików graficznych i dźwiękowych) — poza niebem i piosenką w intro (niżej).

## Dźwięki z plików (w paczce, `osiedle/audio/*.mp3` poza piosenką, lista: `osiedle/audio/README.md`; v285c, D2943)

- Wygenerowane przez nas na własnym komputerze modelem Stable Audio Open 1.0 (Stability AI), potem przycięte, wyrównane i zapętlone
  (`experiments/probki_build.mjs` w Labie). Licencja modelu: Stability AI Community License — użycie, także komercyjne do 1 mln USD
  rocznego przychodu, bez opłat; wygenerowane pliki należą do nas. Wymagana informacja: „This Stability AI Model is licensed under the
  Stability AI Community License, Copyright © Stability AI Ltd. All Rights Reserved.” Powered by Stability AI.
- Każdy z tych dźwięków ma w grze zapas z syntezy (`?probki=0` albo „dźwięki z plików” w opcjach — sama synteza).

## Niebo w filmie INTRO (w paczce, `osiedle/js/view_kino_dane.js`, `KSKY_B64`)

- Obraz nocnych chmur wygenerowany przez nas modelem FLUX.1 [schnell] (Black Forest Labs, licencja Apache-2.0; stable-diffusion.cpp),
  zgnieciony do 128 × 40 kolorów palety filmu i zapisany w kodzie (base64); model ani pełny obraz nie są w paczce. Ta sama licencja co kod gry.
- Pozy postaci w filmie wpisane ręcznie jako klatki kluczowe na podstawie szkiców referencyjnych (szkice nie są w paczce).

## Piosenka w intro (w paczce, `osiedle/audio/intro_muzyka.mp3`)

- „Miasto grzechu” — utwór własny właściciela (Michał Kąkol), zrobiony w Suno; w grze 0:00–1:36 z wyciszeniem na końcu (D1760).
- NIE jest objęty licencją MIT kodu gry (`LICENSE`): wszelkie prawa zastrzeżone; użyty w grze za zgodą właściciela.

## Usługa pokoi (nasza, poza paczką)

- furki-relay.kakol.workers.dev: kod pokoju i wymiana ofert połączenia (WebRTC) oraz krótkotrwałe dane TURN (Cloudflare Realtime) tylko dla członka
  żywego pokoju; darmowy plan Cloudflare Workers. Kod usługi jest w Labie (nie w tym repozytorium).
