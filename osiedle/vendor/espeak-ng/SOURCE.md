# eSpeak NG w FURKI — źródła, wersje i zmiany

**In English:** `espeak-ng.js` and `espeak-ng.data` in this folder are a **modified** copy of **eSpeak NG** (GPL-3.0-or-later; the licence
text is `COPYING` here). They come from the npm package `@echogarden/espeak-ng-emscripten` **0.3.5** (eSpeak NG compiled to JavaScript by
Emscripten) and were changed on **2026-12-19** by `trim.mjs` (this folder): the data file holds only what the Polish voice reads, the
JavaScript's data file list is rewritten for it, and some base64 literals are cut into two joined strings (the same string). The pinned
package, the upstream repositories and the exact steps are below; `trim.mjs` rebuilds both files from the package.

## Pliki w tym katalogu

| Plik | Co to jest |
|---|---|
| `espeak-ng.js` | silnik eSpeak NG (Emscripten, wasm2js) — **zmieniony**, opis zmiany na początku pliku |
| `espeak-ng.data` | dane głosu polskiego — wycinek pliku `espeak-ng.data` z paczki |
| `COPYING` | tekst licencji GNU GPL, wersja 3 (z paczki, bez zmian) |
| `trim.mjs` | skrypt, który z paczki robi oba pliki wyżej (część „Corresponding Source”, GPL-3.0 §1) |
| `SOURCE.md` | ten opis |

## Skąd (wersje przypięte)

- **Paczka npm** `@echogarden/espeak-ng-emscripten@0.3.5` (licencja w paczce: GPL-3.0):
  - https://registry.npmjs.org/@echogarden/espeak-ng-emscripten/-/espeak-ng-emscripten-0.3.5.tgz
  - integrity `sha512-Izbkm7NWccwb//RKgOp1/0k21StKN1DFIn+K7GU1XN7n6pmSi4bsk/0tYUsgQbysC4GVyrVompNmLInU/BFE+A==`,
    SHA-256 pliku `.tgz`: `6b0bac048e123de9a690e3fe79346ed377c18797e9b09c3e0d8761a3ac00abe6`
- **Repozytorium paczki** (niezmienione pliki wynikowe i instrukcja budowania w README):
  https://github.com/echogarden-project/espeak-ng-emscripten, commit `ea36b43595facf07f1c5dc487b9f0de3340c1b5e`
  (`gitHead` paczki 0.3.5, 2025-08-19).
- **Kod źródłowy silnika (C)**: fork Echogarden https://github.com/echogarden-project/espeak-ng, gałąź `fork`
  (budowanie: `./build-emscripten.sh`), oparty na eSpeak NG https://github.com/espeak-ng/espeak-ng.
  - Paczka nie zapisuje, z którego commitu forka ją zbudowano. Z dat commitów (wniosek, nie zapis paczki): to stan forka z 14.11.2024
    (ostatnia zmiana kompilacji „Use portable approach to detect Windows paths”); poprawki z 19.08.2025 dotyczą kodu JavaScript wokół
    silnika, nie źródła C. Gałąź `fork` przeniesiono 20.07.2026 na nowszy eSpeak NG — ta sama zmiana ma tam dziś commit
    `3f878e7ab06d32784412849d83ba58176d7d463a`, ale na nowszej bazie.

## Co zmieniliśmy (GPL-3.0 §5a) — 19.12.2026

1. `espeak-ng.data`: tylko pliki czytane przez głos polski, w tej kolejności: `intonations`, `phondata`, `phonindex`, `phontab`,
   `pl_dict`, `lang/zlw/pl` (735 678 B z 24 014 553 B). Zawartość każdego pliku bez zmian.
2. `espeak-ng.js`: kod z paczki bajt w bajt, poza trzema miejscami:
   - na początku trzy linie komentarza z opisem zmiany;
   - lista plików danych w `loadPackage({files:[…]…})` przepisana pod mniejszy plik (nazwy, przesunięcia, rozmiar);
   - w literałach base64 segmentów pamięci `n(g,N,"…")` kilka ciągów liter rozciętych na dwa sklejane napisy `"…"+"…"` — po
     sklejeniu ten sam napis, ta sama pamięć (żeby przypadkowy ciąg liter w danych nie wyglądał w pliku jak nazwa własna).
3. Sprawdzone: głos polski z tych plików daje te same próbki dźwięku co paczka (bit w bit, 148 481 próbek dla zdania testowego).

## Jak odtworzyć

```
npm pack @echogarden/espeak-ng-emscripten@0.3.5
tar -xzf echogarden-espeak-ng-emscripten-0.3.5.tgz
node trim.mjs package wynik        # wynik/espeak-ng.js, wynik/espeak-ng.data, wynik/COPYING — bajt w bajt jak w tym katalogu
```

Gra wczytuje silnik w osobnym wątku (Worker) przy pierwszej czytanej linii radia; skrypt `trim.mjs` nie jest uruchamiany przez grę.
