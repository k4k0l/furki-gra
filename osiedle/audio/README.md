# Dźwięki z plików (Z170, v285c, D2940–D2945)

Pliki dźwiękowe gry poza piosenką INTRO (`intro_muzyka.mp3`, utwór Michała — osobno w `docs/THIRD-PARTY.md`). Każdy ma w grze zapas z syntezy
(`js/sound.js`): gra wczytuje je leniwie po pierwszym dźwięku (`js/view_probki.js`), a dopóki pliku nie ma, nie da się go pobrać albo
wyłączysz „dźwięki z plików” w opcjach (`?probki=0`) — gra brzmi jak w v281. Tabelę niżej pisze `experiments/probki_build.mjs` — nie edytuj ręcznie.

**Pochodzenie i licencja:** wygenerowane przez nas na własnym komputerze modelem **Stable Audio Open 1.0** (Stability AI), potem przycięte,
wyrównane głośnością i zapętlone. Licencja modelu: **Stability AI Community License** — użycie także komercyjne bez opłat dla osób i firm
poniżej 1 mln USD rocznego przychodu; wygenerowane pliki należą do generującego. Wymagana informacja: „This Stability AI Model is licensed
under the Stability AI Community License, Copyright © Stability AI Ltd. All Rights Reserved.” — Powered by Stability AI.
Nie użyto TangoFlux (licencja tylko do badań) ani Suno.

| plik | rodzaj | plan | długość | KB | głośność (cel) | szczyt | szew pętli | ujęcie |
|---|---|---|---|---|---|---|---|---|
| `silnik.mp3` | pętla 0.1–3.1 s | L01 | 3.2 s | 16 | -20.3 LUFS (-20) | 0.54 | 0.78× / 0.15× (p99 6.82×) | engine_idle_s2851.wav |
| `pisk.mp3` | pętla 0.1–3.1 s | L04 | 3.2 s | 16 | -20.3 LUFS (-20) | 0.387 | 1.95× / 0.62× (p99 4×) | tyre_squeal_s2861.wav |
| `tlo_dzien.mp3` | pętla 0.1–12.1 s | L23 | 12.201 s | 60 | -26.4 LUFS (-26) | 0.293 | 0.77× / 0.88× (p99 4.14×) | city-ambient-day_seed100.wav |
| `tlo_noc.mp3` | pętla 0.1–12.1 s | L24 | 12.201 s | 60 | -28.4 LUFS (-28) | 0.219 | 0.53× / 1.65× (p99 3.83×) | city-ambient-night_seed101.wav |
| `deszcz.mp3` | pętla 0.1–10.1 s | N04 | 10.2 s | 50 | -25.6 LUFS (-24) | 0.884 | 0.07× / 2.08× (p99 4.81×) | rain-light-loop_seed102.wav |
| `ulewa.mp3` | pętla 0.1–12.1 s | N04 | 12.201 s | 60 | -22.1 LUFS (-22) | 0.874 | 1.86× / 2.73× (p99 4.29×) | rain-heavy-thunder-loop_seed103.wav |
| `park.mp3` | pętla 0.1–12.1 s | L26 | 12.201 s | 60 | -27.3 LUFS (-27) | 0.196 | 3.68× / 3.7× (p99 3.91×) | park-quiet-zone_seed106.wav |
| `zaklady.mp3` | pętla 0.1–12.1 s | L27 | 12.201 s | 60 | -27.4 LUFS (-27) | 0.326 | 1.37× / 1.59× (p99 3.74×) | industrial-zone_seed107.wav |
| `port.mp3` | pętla 0.1–12.1 s | L25, N08 | 12.201 s | 60 | -26.4 LUFS (-26) | 0.662 | 2.37× / 0.05× (p99 17.61×) | seagulls_s2856.wav |
| `syrena.mp3` | pętla 0.1–6.1 s | L06 | 6.2 s | 31 | -20.5 LUFS (-20) | 0.231 | 0.74× / 0.75× (p99 3.06×) | siren_pl_s2852.wav |
| `wybuch_1.mp3` | jednorazowy | S12 | 2.52 s | 15 | -12.4 LUFS (-12) | 0.866 | — | explosions_s2853.wav |
| `wybuch_2.mp3` | jednorazowy | S12 | 2.52 s | 15 | -12.3 LUFS (-12) | 0.828 | — | explosions_s2853.wav |
| `wybuch_3.mp3` | jednorazowy | S12 | 2.52 s | 15 | -12.3 LUFS (-12) | 0.862 | — | explosions_s2853.wav |
| `strzal_1.mp3` | jednorazowy | S09 | 0.47 s | 3 | -19.8 LUFS (-18) | 0.898 | — | gunshots_s2854.wav |
| `strzal_2.mp3` | jednorazowy | S09 | 0.45 s | 3 | -19 LUFS (-18) | 0.858 | — | gunshots_s2854.wav |
| `strzal_3.mp3` | jednorazowy | S09 | 0.46 s | 3 | -19 LUFS (-18) | 0.774 | — | gunshots_s2854.wav |
| `strzal_4.mp3` | jednorazowy | S09 | 0.45 s | 3 | -18.8 LUFS (-18) | 0.781 | — | gunshots_s2854.wav |
| `pies_1.mp3` | jednorazowy | S18 | 0.39 s | 3 | -16.2 LUFS (-16) | 0.647 | — | dog_bark_s2855.wav |
| `pies_2.mp3` | jednorazowy | S18 | 0.4 s | 3 | -16.2 LUFS (-16) | 0.663 | — | dog_bark_s2855.wav |
| `pies_3.mp3` | jednorazowy | S18 | 0.4 s | 3 | -16.4 LUFS (-16) | 0.639 | — | dog_bark_s2855.wav |
| `pies_4.mp3` | jednorazowy | S18 | 0.39 s | 3 | -16.5 LUFS (-16) | 0.62 | — | dog_bark_s2855.wav |
| `golebie_1.mp3` | jednorazowy | N08 | 2.4 s | 15 | -18.2 LUFS (-18) | 0.335 | — | pigeons_s2857.wav |
| `golebie_2.mp3` | jednorazowy | N08 | 2.4 s | 15 | -18.2 LUFS (-18) | 0.338 | — | pigeons_s2857.wav |
| `tlum.mp3` | pętla 0.1–10.1 s | L22 | 10.2 s | 50 | -28.4 LUFS (-28) | 0.243 | 1.54× / 1.88× (p99 5.77×) | crowd_s2858.wav |
| `klakson_1.mp3` | jednorazowy | S16 | 0.82 s | 5 | -16.4 LUFS (-16) | 0.357 | — | car_horn_s2859.wav |
| `klakson_2.mp3` | jednorazowy | S16 | 0.82 s | 5 | -16.4 LUFS (-16) | 0.429 | — | car_horn_s2859.wav |
| `klakson_3.mp3` | jednorazowy | S16 | 0.29 s | 2 | -16.4 LUFS (-16) | 0.618 | — | car_horn_s2859.wav |
| `ogien.mp3` | pętla 0.1–6.1 s | L09 | 6.2 s | 31 | -24 LUFS (-24) | 0.435 | 2.47× / 2.64× (p99 7.38×) | fire_s2860.wav |
| `zderzenie_1.mp3` | jednorazowy | S01, S02 | 0.43 s | 3 | -13.4 LUFS (-13) | 0.488 | — | crash_s2862.wav |
| `zderzenie_2.mp3` | jednorazowy | S01, S02 | 0.62 s | 4 | -13.2 LUFS (-13) | 0.637 | — | crash_s2862.wav |
| `zderzenie_3.mp3` | jednorazowy | S01, S02 | 1.52 s | 10 | -13.3 LUFS (-13) | 0.442 | — | crash_s2862.wav |
| `zderzenie_4.mp3` | jednorazowy | S01, S02 | 1.52 s | 10 | -13.2 LUFS (-13) | 0.499 | — | crash_s2862.wav |

Głośność: pętla — zintegrowana (LUFS), jednorazowy — najgłośniejsze 400 ms. Szew: skok między ostatnią a pierwszą próbką pętli wobec
mediany kroku (przed MP3 / po dekodowaniu); poniżej 99. percentyla własnych kroków = bez trzasku. Mono, 22,05 kHz, MP3 40–48 kb/s.
