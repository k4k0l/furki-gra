# FURKI

**Graj: https://kakol.pro/furki-gra/** — w przeglądarce, na komputerze albo telefonie, bez instalacji i bez konta.

**Wersja 1.0** (v283) — pierwsze oficjalne wydanie, 1.01.2027. Co nowego: `CHANGELOG.md`.

Brutalna i śmieszna gra o mieście z widokiem z góry: kradniesz auta, uciekasz policji, jeździsz taksówką, pizzą, karetką albo lawetą,
strzelasz, rozjeżdżasz i patrzysz, jak miasto na to reaguje — piesi, kierowcy, gołębie, radio i kronika wieczoru. Miasto nad zatoką
(port, plaża, prom, galeria, deptak, tunele i metro, za miastem wieś, kolejka i pola).
Grasz sam, z botami, we dwóch na jednym ekranie albo z kolegami przez sieć (do 8 osób). Nad wszystkim czuwa mistrz gry — Wujek:
komentuje, wysyła SMS-y, rozdaje zadania i kary, potrafi namieszać w mieście; może mówić słowami Twojego własnego modelu językowego.

**Tylko dla dorosłych (18+).** Krew i przemoc wobec ludzi i zwierząt, wulgaryzmy, alkohol, czarny humor; mistrz gry z modelem mówi to,
co model wymyśli. Gra nie ma oceny PEGI i nie jest dla dzieci — mówi to stała linia nad logo na ekranie startowym.

## Jak grać (30 sekund)

1. Otwórz https://kakol.pro/furki-gra/ — ekran startowy, od góry: **INTRO** (film jak z lat 90: noc, drab i furka, z piosenką; klawisz —
   dalej, Esc — menu) · **MIASTO** — start gry (kursor już na nim stoi: Enter, kliknięcie albo stuknięcie) · **JAK GRAĆ** · **TRYBY**
   (mecze z botami) · **GRA PRZEZ SIEĆ** · **USTAWIENIA** · **WIĘCEJ** (dwóch graczy, kronika, boty, pseudonim, napisy końcowe CREDITS).
2. Zaczynasz w aucie: strzałki albo **WASD** — gaz, hamulec, skręt. **E** — wysiadasz; do każdego innego auta podejdź i naciśnij **E** — jest Twoje.
   Zielona ramka u góry mówi, co zrobić teraz (samouczek: kilka kroków, Backspace pomija krok); karta z klawiszami na starcie podpowie resztę.
3. **Esc** — pauza i menu; **JAK GRAĆ** ma wszystkie klawisze i listę tego, co jest w grze.

Gra toczy się w mieście nad zatoką. Wcześniejsze plansze (stare miasto na wyspie, osobna wieś, osiedle) nie są w menu —
https://kakol.pro/furki-gra/osiedle/?stare=1 pokazuje je jak dawniej.

| Klawisz | Co robi |
|---|---|
| ↑ ↓ ← → albo W S A D | jazda (gaz, hamulec i wsteczny, skręt) · pieszo: chód |
| E albo Enter | wsiądź / wysiądź |
| Spacja | hamulec ręczny · pieszo: skok |
| F albo Ctrl | strzał (bez broni: cios) · X / Z — broń |
| Shift | sprint · w aucie: nitro |
| H · B | klakson · następna stacja radia |
| K | zlecenie (taksówka, pizza, wozy służb) |
| M | mapa: w rogu, cała, wyłączona |
| T | czat z mistrzem gry |
| P · Esc | pauza i menu (w grze przez sieć: pokój) |
| R | od nowa |

**Pad** (PlayStation, Xbox) działa od razu: lewa gałka — skręt (pieszo: kierunek chodu); R2 / RT — gaz, L2 / LT — hamulec i wsteczny;
✕ / A — wsiądź / wysiądź; □ / X — strzał; ○ / B — ręczny (pieszo: skok); △ / Y — klakson; L1 R1 / LB RB — broń; L3 — nitro i sprint;
R3 — zlecenie; OPTIONS / MENU — menu; CREATE / VIEW — mapa. Drugi pad to drugi gracz w DWÓCH GRACZY.

**Na telefonie** sterowanie dotykowe włącza się samo: gałka tam, gdzie położysz kciuk
(lewa część ekranu; wychylenie lekko — obrót w miejscu, mocniej — chód, do końca — bieg), przyciski po prawej: STRZAŁ, WSIADAJ,
SKOK / RĘCZNY, SPRINT / NITRO, ◀ broń ▶; pod ☰ mapa, czat, zlecenie, menu. Poziomo widać więcej. Na ekranie najwyżej dwie wiadomości
naraz (najpierw Wujek, zagrożenie i cel); wszystkie, do 80, są w dzienniku — stuknij ✉ na belce u góry albo linijkę wiadomości.

## Gra z kolegą

- **Przy jednym komputerze:** na ekranie startowym **WIĘCEJ → DWÓCH GRACZY** (w grze: Esc → DWÓCH GRACZY) — ekran na pół, każdy ma
  swoje klawisze (lista w JAK GRAĆ).
- **Przez sieć — w domu i przez internet tak samo:** w menu **GRA PRZEZ SIEĆ** → **W MIEŚCIE** → **Załóż pokój**. Dostaniesz 5-znakowy kod
  pokoju i link (KOPIUJ, kod QR) — wyślij go koledze; on klika link albo wybiera **Dołącz** i wpisuje kod (może też wkleić cały link).
  Do 8 graczy w pokoju. Pokój żyje, póki się gra: pierwszy gość ma 5 minut na wejście, potem 15 minut od ostatniego dołączenia, najwyżej
  3 godziny — potem Załóż pokój jeszcze raz.
- **Jak to działa:** gospodarz (ten, kto założył pokój) liczy świat w swojej przeglądarce, goście dostają go na bieżąco. Kod pokoju i
  pierwsze „podanie ręki” przeglądarek idą przez naszą małą usługę pokoi na Cloudflare; potem gra idzie **wprost między przeglądarkami**
  (WebRTC; serwery STUN Cloudflare i Google pomagają się odnaleźć; w jednym domu ruch zwykle zostaje w Waszej sieci). Gdy wprost się
  nie da (sieć komórkowa, firmowa, ścisły NAT), ruch gry idzie przez **serwer pośredniczący TURN Cloudflare**: krótkie dane
  logowania (15 minut, odświeżane same) dostaje tylko członek żywego pokoju. Niczego nie ustawiasz.
- **Nie łączy się?** Na stronie gry przez sieć jest **ZAPROŚ GRACZA**: link dla jednej osoby i krótki kod odpowiedzi, który odsyła
  Ci kolega — działa także bez usługi pokoi. Policja w grze przez sieć jest domyślnie wyłączona (gospodarz włącza ją w ☰ Pokój).

## Mistrz gry

- **Bez modelu (domyślnie):** mistrzem jest automat — Wujek ze scenariuszy gry: komentarze, SMS-y, zadania, ankiety i kary.
  Działa od razu, bez sieci i bez żadnego konta. Poproś go w czacie (**T**) — np. „zrób ulewę”, „wylej olej na moście”, „daj mi gęsi”
  (przechodnie idą za Twoim autem jak za lodziarzem); po pierwszych minutach sam też miesza: nalot rakietowy, krowy na jezdni, zamknięta
  ulica, festyn disco-polo.
- **Z własnym modelem:** przycisk **Mistrz gry** pod obrazem (w grze przez sieć: w ☰ Pokój, P; na telefonie: ☰ → MISTRZ GRY) →
  „model” → rodzaj: własny adres zgodny z OpenAI (Chat Completions), Cloudflare Worker, Ollama albo LM Studio → adres i nazwa modelu
  (klucz tylko, jeśli Twój serwer go chce) → **Zapisz**, potem **Test** (jedno wywołanie na zmyślonych faktach, gra nietknięta).
  Model wywołuje tylko przeglądarka gospodarza, najwyżej 60 razy na godzinę; goście nic nie ustawiają.
- **LM Studio:** wczytaj model, włącz serwer (zakładka Developer, port 1234) i CORS; w grze rodzaj „LM Studio”, adres
  `http://localhost:1234/v1`, nazwa modelu jak w LM Studio. Przeglądarka może zapytać o dostęp do urządzeń w sieci lokalnej — zezwól.
  Model na innym komputerze w domu: strona z https nie połączy się ze zwykłym http w Twojej sieci — wtedy uruchom grę u siebie
  (w folderze tego repozytorium `python3 -m http.server 8000`, potem http://localhost:8000/; gra przez sieć z takiej kopii — przez
  ZAPROŚ GRACZA, bo kody pokoi daje tylko strona z kakol.pro).
- Klucz zostaje tylko w tej przeglądarce (nigdy w adresie ani w plikach gry) i idzie wyłącznie przez https (zwykłe http — tylko do
  localhost). Wyłączenie: rodzaj „automat” i Zapisz albo **Usuń klucz**.

## Co strona wysyła

- Przy starcie strona nie łączy się z nikim poza tym adresem (czcionki i lektor leżą tutaj).
- Radio na żywo (USTAWIENIA → RADIO NA ŻYWO) — dopiero po włączeniu: katalog stacji Radio Browser i strumień wybranej stacji.
- Gra przez sieć — publiczne serwery STUN widzą przy łączeniu adres IP; usługa pokoi na Cloudflare Workers widzi adres IP i wiadomości
  łączenia (nic nie zapisuje na stałe); przez serwer TURN Cloudflare idzie ruch gry tylko wtedy, gdy wprost się nie da.
- Mistrz gry „model” — tylko gdy gospodarz sam wpisze adres swojego modelu; domyślnie mistrzem jest automat (bez sieci).
- Żadnych statystyk ani reklam. Ustawienia zostają w tej przeglądarce (localStorage).

## Autorzy

- **Michał Kąkol** (k4k0l) — pomysł, reżyseria, testy. **Claude** (Anthropic, Claude Code) — kod, grafika, dźwięk; ChatGPT —
  część pomysłów i recenzji. Własna gra inspirowana grami z widokiem z góry z lat 90. — bez ich kodu, grafik, dźwięków, map i nazw.
- Grafika i dźwięki są rysowane i syntezowane w kodzie gry; niebo w filmie INTRO powstało z FLUX.1 [schnell] (szczegóły w
  `THIRD-PARTY-NOTICES.md`).
- Muzyka: piosenka w INTRO **„Miasto grzechu” — Michał Kąkol** (zrobiona w Suno); w grze i w menu chiptune i syntezator z kodu.
- Napisy końcowe w grze: menu → WIĘCEJ → CREDITS.

## Licencje

- Kod i teksty gry: MIT (plik `LICENSE`), © 2026 k4k0l.
- **Piosenka „Miasto grzechu”** (`osiedle/audio/intro_muzyka.mp3`) **nie jest na licencji MIT** — wszelkie prawa zastrzeżone (Michał Kąkol);
  jest w grze za jego zgodą. Fork gry może ją usunąć — film INTRO gra wtedy muzykę z syntezatora.
- Lektor „Komputerek” to eSpeak NG (GPL-3.0-or-later): źródła, wersja i zmiany w `THIRD-PARTY-NOTICES.md` i `osiedle/vendor/espeak-ng/SOURCE.md`,
  tekst licencji w `osiedle/vendor/espeak-ng/COPYING`.
- Czcionki Inter, Space Grotesk, IBM Plex Mono: SIL Open Font License 1.1 (`osiedle/fonts/OFL-*.txt`, źródło `osiedle/fonts/SOURCE.md`).
- `manifest.json`: wszystkie pliki tego wydania z rozmiarem i SHA-256 oraz zmiany względem wersji roboczej.

Błędy i pomysły: zakładka Issues tego repozytorium.

## English

FURKI is a violent, silly top-down city game for the browser (Polish UI): **https://kakol.pro/furki-gra/** — version 1.0 (v283),
the first official release, 1 Jan 2027. Steal cars, run from the police, take taxi, pizza or ambulance jobs, shoot — and watch the town
by the bay react. **Adults only (18+):** blood, violence, swearing, alcohol; the game master can speak with your own language model's
words. Keys: arrows/WASD drive, E get in, F shoot, Space handbrake, M map, Esc menu. The start menu: INTRO (a 90s-style film with a song)
first, then MIASTO — that starts the game.
On a phone touch controls switch on by themselves; at most two messages show at once, all of them in the log under ✉. Gamepads
(PlayStation, Xbox) work. The old boards are hidden (`osiedle/?stare=1` shows them). With a friend: two players on one screen (WIĘCEJ →
DWÓCH GRACZY) or online — GRA PRZEZ SIEĆ → W MIEŚCIE → Załóż pokój gives a 5-letter room code and a link (up to 8 players;
peer to peer over WebRTC, Cloudflare TURN relay when a direct link fails). Game master: a scripted uncle by default (no network) who takes
requests in the chat (T) and messes with the town (rocket raid, cows, oil, a closed street); your own model via „Mistrz gry” → model
(any OpenAI-compatible Chat Completions endpoint, a Cloudflare Worker, Ollama or LM Studio at http://localhost:1234/v1).
Made by Michał Kąkol (idea, direction, testing) and Claude (code, graphics, sound). Licence: our code and texts MIT
(`LICENSE`); the intro song „Miasto grzechu” is NOT under it (all rights reserved, Michał Kąkol); the speech engine eSpeak NG is
GPL-3.0-or-later; fonts SIL OFL 1.1 — see `THIRD-PARTY-NOTICES.md`. Bugs and ideas: Issues.
