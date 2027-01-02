# Multiplayer Furek

Pierwsza grywalna próba to auta na boisku Osiedla. Pokój prowadzi przeglądarka gospodarza. Ona liczy ruch, kontakt z piłką i gole. Każdy gość ma jedno połączenie WebRTC z gospodarzem. Boisko korzysta z oryginalnych funkcji Osiedla dla jazdy, zderzeń, przedmiotów i bramek. Pomocnicza reguła próby przywraca auto na boisko po wyjechaniu poza linię. Pokój ma osiem miejsc łącznie z gospodarzem.

## Gra przez internet: jedno polecenie u gospodarza (Z462, D940–D947)

Najprościej: na swoim komputerze `node tools/graj/graj.mjs`. Przeglądarka od razu otwiera Twoją stronę z założonym pokojem. Po mniej
więcej minucie, gdy adres publiczny zacznie działać, terminal i strona pokazują link „Wyślij znajomym: https://….trycloudflare.com/k/KOD”
z kodem QR (na stronie z KOPIUJ). Znajomy klika link, strona sama dołącza i gracie. Pokój sam otwiera się ponownie z tym samym kodem,
więc link działa przez całą grę. Ctrl+C kończy wszystko. Nic nie jest hostowane na stałe (D6), nie trzeba żadnego konta. Gdy WebRTC nie połączy dwóch
przeglądarek, gra przechodzi przez „rurę” na serwerze sesji gospodarza (`rura.mjs`, `rtc.mjs` armPipe) i pod obrazem widać
„· przez serwer”. `--tylko-dom` gra tylko w domu (z domowym pośrednikiem TURN, Z470; `experiments/lan_start.mjs` to skrót do niego), a dwuklik
w `graj.command` (macOS) / `graj.cmd` (Windows) albo `./graj` w folderze repozytorium robi to samo bez terminala. Policja w grze sieciowej jest
domyślnie wyłączona (Z471): gospodarz włącza ją w ☰ Pokój (P), zanim ktoś dołączy. Opis, opcje, ograniczenia i testy:
`tools/graj/README.md`.

## Gra przez internet z kakol.pro (Z463, D951–D955)

Bez instalowania czegokolwiek: otwórz grę sieciową z kakol.pro (`…/furki-gra/multiplayer/town.html`) i kliknij **Załóż pokój**.
Na górze panelu dostaniesz duży 5-znakowy kod pokoju i „Link dla znajomych” (`…/town.html?map=…&room=KOD`) z KOPIUJ i kodem QR. Znajomy
klika link — strona sama dołącza — albo otwiera grę, wybiera **Dołącz** i wpisuje kod (może też wkleić cały link albo wiadomość z nim).
Link i kod działają, póki pokój jest otwarty: pierwszy gość musi wejść w 5 min, potem do 15 min po ostatnim dołączeniu, najdłużej 3 h;
później Załóż pokój jeszcze raz (nowy kod).

Jak to działa: kod pokoju i pierwsze „podanie ręki” przeglądarek idą przez małą usługę pokoi na darmowym planie Cloudflare
(Worker `furki-relay` na `workers.dev`, `cloud/src/relay.js`; Michał 27.12: „B!” — wyjątek od D6). Sama gra idzie potem bezpośrednio
między przeglądarkami (WebRTC, z pomocą serwerów STUN). **Serwer TURN** (droga przez Cloudflare, gdy bezpośrednia się nie da — sieć komórkowa, sieci
firmowe, ścisłe NAT-y) działa od v270 (klucz TURN ustawiony, D955; sprawdzone 30.12 `zcloud_relay_live.mjs --turn-check`): strona w pokoju
pobiera z `/turn` krótkie dane logowania (15 min, odświeżane same) i dokłada je do STUN. Klucz TURN siedzi tylko w Workerze (dwa sekrety), nigdy w repo ani na stronie. Adres usługi jest w jednym miejscu:
`CHMURA.relay` w `chmura.mjs`.

- Usługa nic nie loguje (logi i obserwowalność Cloudflare wyłączone), pokój nic nie zapisuje. Najwyżej 8 graczy, limity wiadomości i prób
  z jednego adresu (nowe pokoje: 3 na minutę — Cloudflare liczy to luźno, sporo więcej przechodzi). Strony innych witryn w przeglądarce
  są odrzucane (to nie chroni przed skryptem). Darmowy plan ma dzienny limit czasu pokoi (~28 pokojo-godzin); po nim do północy UTC
  usługa pokoi odmawia, a strona podpowiada ZAPROŚ GRACZA.
- Strona z tego komputera albo z domowej sieci (localhost, 192.168.x, 10.x, …) działa po staremu (własne `/relay` albo `?relay=`);
  serwer sesji `node tools/graj/graj.mjs` (sekcja wyżej) ma pierwszeństwo ze swoją usługą i rurą. ZAPROŚ GRACZA (link + krótki kod
  odpowiedzi) zostaje jako zapas, gdy usługa pokoi nie odpowiada.
- `?przez=turn` w adresie wymusza drogę tylko przez TURN (sprawdzian; obie strony; ma sens dopiero z kluczem TURN).

Wdrożenie (sesja główna): `sh cloud/deploy.sh --relay` (sam Worker; logowanie `cd cloud && node_modules/.bin/wrangler login`).
TURN (tylko decyzją Michała, D955): TURN Cloudflare jest darmowy do 1000 GB miesięcznie, ruch ponad to jest płatny i **nie ma limitu
wydatków**; Worker wydaje dane tylko członkom żywego pokoju, najwyżej 300 na dobę, ale to ogranicza liczbę danych, nie przesłane bajty —
ryzyko opłaty jest małe, nie zerowe. Klucz zakłada się raz w panelu Cloudflare **Realtime → TURN Server → Create** (logowanie wranglera
nie ma uprawnienia do kluczy TURN; jeśli panel prosi o kartę lub płatny plan — stop), potem `sh cloud/turn_secret.sh` — pyta o
identyfikator klucza i jego sekret, wkleja się je tylko tam. Wyłączenie: `wrangler secret delete TURN_KEY_SECRET`.

Testy: `node experiments/zcloud_test.mjs` (bez sieci), `node experiments/zcloud_relay_live.mjs [--limits]` (wdrożona usługa z Node, lekkie),
przeglądarki tylko na Nucboxie: `sh experiments/zcloud_nucbox.sh auto|turn` (pod blokadą; `turn` dopiero z kluczem TURN).

## Uruchomienie

W katalogu repozytorium uruchom:

```sh
python3 -m http.server 8000 --directory publish
```

Otwórz `http://localhost:8000/multiplayer/`. Dwie karty wystarczą do ręcznej próby. Do gry na różnych komputerach udostępnij tę samą wersję strony przez HTTPS. Przeglądarka gospodarza powinna pozostać aktywna.

Przez internet najprościej kodem pokoju (MP4, opis niżej: „Gra przez internet”): gospodarz wybiera „UTWÓRZ POKÓJ” i podaje
znajomym 5-znakowy kod, każdy gość wpisuje go i wybiera „DOŁĄCZ”. Bez usługi pokoi (np. w jednej sieci, z `http.server` jak wyżej)
zostaje zaproszenie linkiem (Z151, D111):

1. Gospodarz wybiera „ZAPROŚ GRACZA” (pokój zakłada się sam) i wysyła link jednej osobie: „KOPIUJ LINK” (na telefonie także
   „UDOSTĘPNIJ”), albo daje zeskanować kod QR linku z ekranu (Z259: telefon, drugi komputer). Strona otwarta jako `localhost` ostrzega — link musi mieć adres sieciowy komputera gospodarza, np. `http://<adres>:8000/…`.
2. Gość tylko otwiera link. Strona sama dołącza i pokazuje duży krótki kod z przyciskiem „KOPIUJ KOD” (na telefonie także „WYŚLIJ”);
   gość odsyła go gospodarzowi.
3. Gospodarz wkleja kod gdziekolwiek na stronie (Ctrl+V; może to być cała wiadomość z czatu — kod sam się znajdzie) — jest przyjmowany
   od razu, bez przycisku; potem „łączę…” i „Połączono”. **To jedno krótkie wklejenie zostaje** (Z259: ok. 59 znaków; w Z151 ok.
   110–170, przed nim ok. 2 KB): bez usługi pokoi nic innego nie odniesie odpowiedzi (D191 w KOLEJKA.md: jak dojść do kodu 6–8 znaków). Każda następna osoba dostaje
   własny link; kilka zaproszeń może czekać naraz, każda odpowiedź sama trafia do swojego, a zaproszenie bez odpowiedzi wygasa po 10 min
   („Zaproszenie wygasło — wyślij nowy link”) i zwalnia miejsce.
4. **Bez żadnego wklejania w jednej sieci:** uruchom lokalnie usługę pokoi (niżej, „Próba u siebie”, bez konta Cloudflare):
   `cd cloud && npm install && npx wrangler dev --ip 0.0.0.0`, a grę otwórz z `?relay=ws://<adres tego komputera>:8787/relay` —
   wtedy działa 5-znakowy kod pokoju (UTWÓRZ POKÓJ / DOŁĄCZ).
5. Domyślnie przeglądarki próbują adresów lokalnych. Przez internet w obu kartach można wpisać konfigurację STUN i TURN przed
   zestawieniem połączenia. TURN przydaje się, gdy routery uniemożliwiają bezpośredni ruch. Usługa pokoi (niżej) przekazuje te same
   opisy połączeń zamiast ręcznego wklejania.

## Na cały ekran i mistrz gry z modelem w domu (Z433, Z436; D870, D872)

Obraz gry zajmuje całe okno, jak w grze solo. Zaproszenie, pole na kod gościa, mapa, mecz, policja, trybuna i przycisk „Mistrz gry” (obok
„dźwięk”, pod zaproszeniem) są w jednym panelu nad prawą stroną obrazu: otwiera się sam, gdy coś na Ciebie czeka (zaproszenie bez odpowiedzi,
kod gościa do odesłania), chowa się, gdy gra już idzie; **P** albo przycisk **☰ Pokój** w lewym górnym rogu otwiera go i chowa. Pod przyciskiem
w grze widać skrót licznika (klatki na sekundę, RTT), a komunikaty strony przez 6 s u dołu obrazu.

Mistrz gry domyślnie z modelu w Twojej sieci (np. LM Studio na innym komputerze): obok stron, w katalogu podawanym przez `http.server`
(`publish/`), połóż plik `lokalne.json` — git go pomija, więc nigdy nie trafia do repo ani do kopii publicznej (tam zostaje automat):

```json
{ "mg": { "tryb": "model", "preset": "lmstudio", "url": "http://<adres komputera z LM Studio>:1234/v1", "model": "bielik-11b-v3.0-instruct" } }
```

Plik musi leżeć w `publish/` tej kopii, którą podajesz (główny katalog Labu albo kopia do gry w sieci) — np.
`cp <skąd masz plik>/lokalne.json <kopia>/publish/` i sprawdź `http://<adres>:8000/lokalne.json` w przeglądarce.
Strona gospodarza otwarta z tego komputera albo z sieci domowej (localhost, adres prywatny, `.local`, Tailscale) sama ustawia wtedy „Mistrz gry: model …” — dopóki sam nie wybierzesz
inaczej w panelu „Mistrz gry” (Twój wybór w tej przeglądarce wygrywa; klucza w pliku nie ma i strona go stamtąd nie czyta). **Zmiana
modelu:** w LM Studio załaduj inny model, a jego nazwę (z listy `GET /v1/models`) wpisz w `"model"` w `lokalne.json` i odśwież stronę —
albo jednorazowo w grze: „Mistrz gry” → model → pole „model” → Zapisz (wtedy obowiązuje Twój zapis, nie plik). Model bez „myślenia”.

## Kod zwięzły (Z151, D111; format 2 — Z259)

Zaproszenie i odpowiedź to jeden ciąg liter i cyfr (`[0-9A-Za-z]`; format 2: zaproszenie ok. 82, odpowiedź ok. 59 znaków; format 1:
ok. 110–170; było ok. 1–2,5 KB JSON-u). **Format 2 (Z259):** każda strona przed `setLocalDescription` ustawia swoje dane ICE na
wyprowadzone z własnego odcisku DTLS (ufrag 4 + pwd 22 znaki — Chrome i Firefox to przyjmują), więc kod ich nie niesie; odpowiedź gościa
niesie tylko jego adres publiczny IPv4 (IPv6 albo adres lokalny tylko gdy droga IPv4 jest słaba: NAT zależny od portu, brak adresu
publicznego, słabe IPv4 gospodarza) — w jednej sieci gospodarz poznaje adres gościa z jego pakietów kontrolnych (peer-reflexive).
Bity bez wyrównań, 4 bity wersji u odpowiedzi, CRC-16. `?codes=long` wymusza format 1 (wszystkie adresy). Strona czyta oba formaty
i na zaproszenie w formacie 1 (starsza strona) odpowiada formatem 1. Moduł
`sdpcode.mjs` bierze z opisu WebRTC tylko to, czego potrzebuje kanał danych: dane ICE (ufrag, pwd), odcisk DTLS (SHA-256) i jego rolę
(`setup`), a z kandydatów typ, transport, adres i port; druga strona odbudowuje resztę opisu ze stałych wartości (zawsze tylko opis
**drugiej** strony — własnego przeglądarka nie dostaje zmienionego). Bajty: format i rodzaj, bajt wersji (FNV-1a z `PROTOCOL|mapa` —
kod z boiska, z miasta albo z innej wersji strony jest odrzucany), długości danych ICE, u odpowiedzi 16-bitowy znacznik zaproszenia,
dane ICE, odcisk, kandydaci, CRC-16; całość jako jedna liczba w systemie 62 (bez `-`, `_` i `~`, które czaty psują albo formatują).

- **Kandydaci.** Zawsze (do 240 znaków): przekaźniki TURN (2), adres publiczny IPv4 (2) i najlepszy IPv6 (1 — za CGNAT-em IPv4 to
  jedyna droga bezpośrednia), zwykłe adresy IPv4 (4: sieć lokalna, VPN), nazwy mDNS (2). Reszta, tylko do 160 znaków. Pomijane:
  TCP active (port 9), adresy link-local, pętli zwrotnej i `0.0.0.0`, duplikaty z dwóch serwerów STUN. Gdy jakaś klasa kandydatów
  (host, srflx, relay) zostałaby pusta, idzie stary kod JSON.
- **JSON zawsze działa.** Opis, którego format nie uniesie (dwie sekcje `m=`, stary DTLS/SCTP, `mid` inny niż `0`, inny port SCTP, sam
  odcisk SHA-1, nietypowe długości danych ICE), idzie jak dawniej jako JSON; strona czyta oba rodzaje. `?codes=json` w adresie wymusza
  JSON — dla drugiej strony ze starszą wersją gry (ona nie czyta kodów zwięzłych). Na zaproszenie w JSON-ie gość sam odpowiada JSON-em.
- **Link.** `…/town.html#j=<kod>` — z adresu strony gospodarza przechodzą tylko `?codes=` i `?relay=` (nigdy `?test`, `&bot`, `?lag`).
  Gość po otwarciu zdejmuje kod z paska adresu (`history.replaceState`), żeby odświeżenie nie użyło zużytego zaproszenia.
- **Prywatność.** Część po `#` nie trafia do serwera gry ani do dziennika `http.server`. Cały link — z kodem — zostaje jednak w czacie,
  którym idzie, w przekierowaniach linków (np. Safe Links, l.facebook.com) i w historii przeglądarki, tak jak dawny kod JSON. Kod
  zawiera publiczny adres gospodarza i przydaje się ok. 10 min. Strona nie zapisuje kodów w konsoli; błędy przeglądarki (które cytują
  linię opisu z adresem) zastępuje polskim komunikatem.
- **Usługa pokoi** (MP4) zostaje przy JSON-ie: wysyła kandydatów po jednym (trickle), a kod zwięzły zamyka listę kandydatów.
- **Testy.** `experiments/z151_codes_test.mjs` (format na syntetycznych opisach z adresami dokumentacyjnymi: odbudowa, długości,
  wybór kandydatów, co idzie JSON-em, uszkodzenia, wklejanie, link, komunikaty) i `experiments/z151_invites_test.mjs` (zaproszenia na
  atrapie RTC: kilka naraz, odpowiedzi w odwrotnej kolejności, wygasanie, stary JSON, panel strony na atrapie DOM). W przeglądarkach:
  `experiments/z151_browser_probe.mjs` (strona `z151_codes_browser.html`: Chrome i Firefox przyjmują każdy odbudowany opis, para
  połączeń w 5 s) oraz `browser_probe.mjs --link` i `--codes json` (`run_browser.sh`: mp-town-link, mp-town-json, z151-codes).

## Co Claude może podłączyć

`room.mjs` działa także w Node. Pokój nadaje identyfikator graczowi i wykonuje jeden krok świata co 50 ms w demonstracji. Adapter przekazuje mu cztery operacje:

| Operacja | Umowa |
| --- | --- |
| `join(id)` | Tworzy postać albo przydziela miejsce i pojazd. |
| `leave(id)` | Zwalnia miejsce i sterowanie. Miasto może zachować pusty pojazd. |
| `step(inputs)` | Dostaje mapę poleceń wszystkich graczy i przesuwa wspólny świat o jeden krok. |
| `view(id)` | Zwraca samodzielny obraz świata dla danego odbiorcy, gotowy do serializacji. Na boisku każdy widzi wszystko. |

`pitch.mjs` jest pierwszym adapterem. Przy podłączaniu miasta zastąp go adapterem Osiedla. `session.mjs` wiąże połączenie z jednym graczem po stronie gospodarza. `rtc.mjs` tworzy kanały i wymienia opisy połączenia. `demo.mjs` łączy te części z klawiaturą i rysuje boisko.

### Co płynie między komputerami

- Kanał pewny dostarcza powitanie z identyfikatorem gracza, wersją protokołu, wersją boiska i pełnym stanem początkowym. Można dołączyć w połowie meczu i od razu zobaczyć wynik.
- Drugi kanał przesyła bieżące sterowanie oraz pełne, numerowane klatki stanu bez ponawiania. Starsza klatka zostaje pominięta. W każdej jest aktualny wynik, więc pojedyncza strata pakietu nie gubi gola. Gdy kolejka wysyłki przekracza 16 KiB, połączenie pomija aktualizację. Następna klatka jest samodzielna.
- Gospodarz przyjmuje kolejno numerowane polecenia wyłącznie dla właściciela połączenia. Przy braku świeżych danych przez ponad dziesięć kroków zwalnia przyciski. `ack` wskazuje najnowszy przyjęty numer sterowania. Dotyczy przytrzymywanych klawiszy. Jednorazowe akcje, np. zajęcie fotela, wymagają osobnego polecenia z numerem i jednokrotnego rozstrzygnięcia.
- Zamknięcie połączenia usuwa gracza. Wyjście gospodarza kończy mecz. Obecny gość rysuje ostatnią klatkę gospodarza. Przewidywanie własnej jazdy, wygładzanie ruchu innych i przenoszenie gospodarza pozostają dalszymi pracami. JSON i pełne klatki dają prosty punkt odniesienia do pomiaru.

## Kolejność integracji miasta

1. Wydziel dane pojedynczej osoby z pól świata dotyczących gracza, w tym pojazd, postać pieszą i pościg. Pierwszy sprawdzian to dwóch graczy próbujących w tym samym kroku wejść do tej samej furki. Gospodarz przydziela jedno miejsce. Obie przeglądarki pokazują tego samego kierowcę.
2. Nadaj trwałe identyfikatory ruchomym obiektom. Zachowuj auta widoczne dla dowolnego gracza. `view(id)` powinno obejmować sąsiedztwo i to, co za chwilę może wjechać na tor gracza. Kiedy kierowcy się spotkają, muszą zobaczyć ten sam pojazd, piłkę i kolizję. Otwarty most i wynik są wspólne. Papierki i iskry można rysować lokalnie.
3. Własne auto można prowadzić od razu lokalnie, po czym korygować je z gospodarzem. Najpierw rozszerz klatkę o pełny stan modelu jazdy i numer kroku wykonania polecenia. Sama pozycja, kąt i ostatni numer odebranego klawisza nie wystarczą do powtórzenia poślizgu. Wyniki bramek i kolizji nadal liczy gospodarz.
4. Próbuj dwóch skrajności przy czterech, potem ośmiu osobach. Wszyscy na boisku sprawdzają opóźnienie kontaktu z piłką. Każdy w innej dzielnicy sprawdza koszt symulacji miasta. Mierz czas kroku gospodarza (95. percentyl wobec budżetu 50 ms), wysyłkę do każdego gościa, opóźnienie i wiek ostatniej klatki. Osobno sprawdź połączenie bezpośrednie, przez TURN i zatrzymanie karty gospodarza w tle. Szesnaście osób to późniejsza próba obciążenia.

## Protokół 2 (MP0.5)

- **Sterowanie.** Gość wysyła migawkę klawiszy przy każdej zmianie i jeszcze raz co krok. Każdy pakiet niesie 4 ostatnie
  migawki z numerami, więc utrata jednego pakietu nic nie kosztuje. Gospodarz kolejkuje nowe numery i stosuje jedną na krok, po
  kolei: klawisz wciśnięty i puszczony między dwoma krokami działa przez dokładnie jeden krok. `ack` w klatce to numer migawki
  użytej w ostatnim kroku (od niego przewidywanie powtórzy resztę).
- **Jednorazowe akcje** (drzwi, strzał, klakson) to rosnące liczniki, nie stan klawisza: gra dostaje liczbę nowych naciśnięć,
  raz, nawet gdy ten sam pakiet dojdzie dwa razy.
- **Za duża klatka** dla jednego gościa jest dla niego pominięta (licznik `stats.oversize`), a reszta gości dostaje swoje.
  Wcześniej wyjątek przerywał wysyłkę do wszystkich.
- **Powitanie** dłuższe niż 12 KiB idzie w częściach (kanał pewny, w kolejności). Miejsce jest zajęte dopiero po wysłanym
  powitaniu, więc nie zostaje miejsce-duch.
- **„Rozłącz”** wysyła `bye`: u gospodarza widać „Gracz wyszedł.”, u gościa „Gospodarz zakończył grę.”, a nie błąd kanału.
  `publish` po wyjściu gościa zwraca `false`.
- **Czas łączenia.** Licznik 30 s rusza u gospodarza dopiero po przyjęciu odpowiedzi. Gość czeka do 10 min, aż gospodarz ją
  wklei. Po 20 s zbierania adresów kod idzie z tym, co zebrano (błąd tylko wtedy, gdy nie ma żadnego adresu).
- **Domyślny STUN** (publiczne serwery Google i Cloudflare), gdy pole ICE jest puste.

Testy: `experiments/multiplayer_session_test.mjs` (atrapa RTC i zegara, 7 przypadków).

## Próba na dwóch maszynach (MP0.6)

`experiments/mp_two_machines.mjs`: gospodarz w headless Chrome na laptopie, gość na drugiej maszynie (Nucbox, WSL2, przenośny
`chrome-headless-shell`) przez ssh. Kody połączenia idą tylko rurą ssh; wynik zawiera liczby i rodzaj połączenia, nigdy adresy.
Wynik 27.11 (`out/regress/v52/mp-two-machines.txt`):
- domyślnie (Chrome chowa adresy lokalne za nazwami mDNS, tylko publiczny STUN) połączenie **nie przechodzi**: gość siedzi za
  NAT-em WSL w NAT-cie domowego routera (podwójny NAT, zachowuje się jak symetryczny) — takie sieci potrzebują TURN (D8);
- z prawdziwymi adresami lokalnymi gospodarza (`--lan`, przez Tailscale) — połączenie bezpośrednie, RTT 4–5 ms, gospodarz
  20,0 kroku/s, u gościa 591 klatek w 30 s, odstęp p95 78 ms, max 81 ms, ~3,6 kB/s w każdą stronę.

## Czy strona sieciowa może być artefaktem claude.ai (MP0.7)

Nie. Według zasad strony artefaktu (narzędzie Artifact, 27.11.2026): **Worker — TAK** (z własnych plików albo `blob:`), **WebRTC
— NIE** (ramka artefaktu go nie dopuszcza), **WebSocket / fetch do zewnętrznego adresu — NIE** (CSP blokuje wszystko poza
kilkoma CDN-ami skryptów). Piaskownica Osiedla może dalej być artefaktem (gra jednoosobowa), ale gra sieciowa potrzebuje
zwykłej strony pod HTTPS i przekaźnika poza claude.ai — to decyzja D8.

## Zegar gospodarza (MP0.4)

Przeglądarka dławi zegary na głównym wątku karty w tle do około jednego wywołania na sekundę. Gospodarz w ukrytej karcie liczył
wtedy 1 krok na sekundę, a goście dostawali klatki co 1000 ms (zmierzone 27.11). Dlatego czas odmierza osobny Worker
(`clock.mjs`): co pół kroku wysyła sygnał, a strona wykonuje zaległe kroki, najwyżej 5 naraz. Po dłuższej przerwie nie nadrabia,
tylko przeskakuje, więc nie zawiesi karty. Do gości idzie jedna, najnowsza klatka. Rysowanie działa osobno, w
`requestAnimationFrame`. Odbiór: gospodarz ukryty przez 6 min 10 s, co najmniej 19 kroków/s w każdym oknie 10 s, a u gościa odstęp
klatek p95 ≤ 100 ms i max ≤ 250 ms (`experiments/run_browser.sh --long`).

## Powtarzanie testów

`node experiments/multiplayer_room_test.mjs` sprawdza sterowanie, kolejność pakietów, zwolnienie gazu, wyjście i ponowne zajęcie miejsca. Ładuje też rzeczywiste skrypty boiska, zdobywa bramkę i wykonuje 400 kroków z ośmioma autami. Do próby przeglądarkowej służy osobna instrukcja poniżej.

Z katalogu repo uruchom `python3 -m http.server 8001`, otwórz `http://localhost:8001/experiments/multiplayer_browser_test.html` i wybierz „Sprawdź pokój”. Możesz podać tę samą listę serwerów ICE co w demonstracji. Test zestawia siedem prawdziwych połączeń gości do gospodarza w jednym silniku przeglądarki. Gość strzela gola, sześciu kolejnych dołącza po bramce, a po rozłączeniu jednego wszyscy dostają nową liczbę aut. Próba mierzy zgodność stanu. Wydajność pełnego miasta, jakość sterowania przez internet, Safari i połączenia przez TURN wymagają osobnych prób.

## Miasto przez pokój (MP2, v90)

- `town.html` — ta sama strona sieciowa, ale zamiast boiska całe Osiedle. Gospodarz liczy miasto (`town.mjs`), gość odtwarza swój kawałek
  z klatek (`replicate.mjs`) i rysuje go rysowaniem piaskownicy. Powitanie niesie tylko mapę i ziarno: miasto stałe gość buduje sam.
- Klatka: auta, ludzie i strzały w największym kadrze gracza + 3 bl (zaokrąglone tablice, trwałe id `nid`), wszyscy gracze, wspólne
  stany (most zwodzony, prom, torba, wynik), komunikaty i dźwięki dla tego gracza, pełny stan własnego auta (pod przewidywanie, MP3).
- Klawisze: strzałki albo WASD, spacja hamulec, Ctrl strzał (trzymany liczy się co krok), E drzwi, H klakson.
- Budżet (zmierzony): ramka p95 1,8 KB, max 2,1 KB; wysyłka gospodarza do 7 gości ~1,4 Mbit/s.

## Gra przez internet: kod pokoju (MP4, D54)

**Jak grać.** Wejdź na stronę gry (po wdrożeniu: `https://furki-osiedle.pages.dev/multiplayer/town.html`, boisko:
`/multiplayer/`; z ekranu startowego Osiedla: „GRA PRZEZ SIEĆ”).
1. Gospodarz wybiera „UTWÓRZ POKÓJ”. Na stronie pojawia się kod z 5 znaków, np. `K7QX4` — bez liter i cyfr, które łatwo pomylić
   (0, O, 1, I, L, U). Podaje go znajomym (czat, telefon, na głos).
2. Gość wpisuje kod (wielkość liter nie ma znaczenia, spacja i myślnik też nie) i wybiera „DOŁĄCZ” albo Enter. Połączenie zestawia się
   samo, zwykle w ułamku sekundy; status mówi „Grasz w mieście gospodarza.”.
3. Następni goście tak samo, do 8 graczy razem z gospodarzem. Kod działa, dopóki gospodarz ma otwartą stronę; wygasa po 15 min bez
   nowych graczy, po 10 min, jeśli nikt się nie połączył, albo po 3 godzinach. Gra trwa dalej — kod jest potrzebny tylko do wejścia.
   Nowy kod: znowu „UTWÓRZ POKÓJ”.

Błędy po polsku: „Nie ma pokoju o tym kodzie”, „Pokój jest pełny (8 graczy)”, „Gospodarz zamknął pokój”, „Pokój wygasł…”, „Nie ma
połączenia z usługą pokoi” (wtedy zostaje zaproszenie linkiem). Jeśli połączenie nie powstaje mimo kodu („Nie udało się połączyć. Sprawdź
konfigurację ICE/TURN.”), sieć którejś osoby blokuje ruch bezpośredni — potrzebny serwer TURN wpisany w „Połączenie przez internet”
(D8: dopiero, gdy prawdziwa próba przez internet to pokaże).

**Jak to działa.** Przekaźnik (`cloud/src/relay.js`) to Cloudflare Worker z jednym Durable Object na pokój. Gospodarz otwiera do niego
WebSocket i dostaje kod; gość łączy się z kodem. Przekaźnik przenosi tylko sygnały WebRTC między gospodarzem a każdym gościem (po
numerze gościa): ofertę, odpowiedź i adresy kandydatów, wysyłane od razu, jeden po drugim (bez czekania na zebranie wszystkich, co na
Nucboxie trwało 20 s). Potem gra idzie bezpośrednio przez WebRTC, jak przy kodach ręcznych; gość od razu zamyka połączenie z
przekaźnikiem. Pokój żyje tylko w pamięci: nic nie jest zapisywane ani logowane (ani treść wiadomości, ani kod, ani adres).
Ograniczenia: 8 graczy naraz, 32 dołączenia na pokój, 16 KiB na wiadomość, 64 KiB od jednego gościa (ponad to rozłączany jest tylko
on), 512 KiB na pokój (zabezpieczenie: wtedy pokój się kończy), 10 wiadomości na sekundę (z zapasem 60) na połączenie, 30 nowych
połączeń i 3 nowe pokoje na minutę z jednego adresu. Gość, który po 2 min nadal czeka, jest rozłączany.

**Darmowy plan Cloudflare (szacunek, v132).** Pokój trzyma swój Durable Object w pamięci, dopóki gospodarz jest połączony (ping co
25 s), a za ten czas liczy się czas pracy: 13 000 GB-s dziennie przy 128 MB na obiekt to ok. 28,9 h pokoi dziennie. Pusty pokój
kończy się po 10 min (ok. 170 pustych pokoi dziennie); zwykła gra, w której wszyscy wchodzą w pierwszych minutach, trzyma pokój
ok. 17–20 min (15 min po ostatnim dołączeniu) — ok. 85–100 gier dziennie; pokój najdłużej 3 h. Wiadomości to drobiazg (100 000
zapytań dziennie, wiadomości liczone 20:1). Po wyczerpaniu limitu nowe pokoje do północy UTC nie powstają (błąd, bez opłat) —
zostaje zaproszenie linkiem. Limit 3 pokoi na minutę z adresu spowalnia jedną osobę (ok. godziny pustych pokoi na zużycie dnia), ale nie
wiele adresów naraz ani kogoś, kto celowo podtrzymuje pokoje sygnałami (do 3 h każdy). Gdyby to się zdarzało, następnym krokiem jest
usypianie gniazd (WebSocket Hibernation), przy którym czekający pokój nie zużywa czasu.

**Gdzie jest przekaźnik (konfiguracja strony).** Domyślnie strona łączy się z `/relay` na własnej stronie (`wss://` pod HTTPS). Na
Cloudflare Pages obsługuje go funkcja `cloud/pages/functions/relay.js`, która przez wiązanie usługi `RELAY` oddaje żądanie Workerowi
`furki-relay` — strona i przekaźnik są pod jednym adresem, bez nazw kont w repo. Inny przekaźnik: parametr `?relay=` w adresie
strony, np. `town.html?relay=ws://localhost:8787/relay` (`http(s)` zamienia się na `ws(s)`).

**Próba u siebie.** `cd cloud && npm install` (wrangler, przypięta wersja; `node_modules` poza repo), potem `npx wrangler dev`
(przekaźnik na `localhost:8787`) i strona jak wyżej z `?relay=ws://localhost:8787/relay`. Wierniej, jak na Cloudflare: w drugim
oknie `sh cloud/deploy.sh --site cloud/pages/site && cd cloud/pages && ../node_modules/.bin/wrangler pages dev` — strona i `/relay`
pod jednym adresem (kopia z chwili zbudowania; po zmianach w `publish/` usuń `cloud/pages/site` i zbuduj ją znowu).

**Wdrożenie** (sesja główna, po przeglądzie): jednorazowo `cd cloud && npm install && node_modules/.bin/wrangler login`, potem
`sh cloud/deploy.sh` — Worker `furki-relay` (z Durable Object, darmowy plan: SQLite) i strona jako projekt Pages `furki-osiedle` z
funkcją `/relay`. Publiczne są tylko `multiplayer/` i `osiedle/`: skrypt kopiuje je do tymczasowego `cloud/pages/site` (reszta
`publish/` — notatki laboratorium, dane — zostaje prywatna), sprawdza, że nigdzie nie ma nazw oryginalnej gry, i bez tego odmawia
wdrożenia; po wdrożeniu folder znika. Konto pochodzi z logowania (bez `account_id` w `wrangler.toml`); dzienniki zapytań Cloudflare
wyłączone (`observability`). Jeśli wdrożenie odrzuci bloki `[[ratelimits]]`, można je usunąć — przekaźnik działa bez nich.

**Testy.** `node experiments/mp4_relay_test.mjs` (w `run_all`): przekaźnik na atrapach gniazd i zegara (kody, dołączanie, przekazywanie
po numerze, limity, sprzątanie, zero wpisów w dzienniku, Worker) i strona przez Workera na atrapie RTC (dwóch gości przy kodzie dostaje
klatki, pełny pokój, zły kod, pół-połączony gość po końcu pokoju) i folder strony (`deploy.sh --site`: tylko dwa katalogi, żadnej
nazwy oryginalnej gry; nic nie wdraża). Próba w przeglądarkach na Nucboxie: `experiments/mp4_relay_probe.mjs` — `wrangler dev`,
gospodarz i dwóch gości w bezgłowym Chrome dołączają kodem i grają 60 s; `--pages` przez `wrangler pages dev` i funkcję `/relay`.

## Mecz kuriera (MP5, v134)

Przed założeniem pokoju gospodarz wybiera mecz: „dowieź torbę na metę” (domyślnie), „utrzymaj torbę 20 s” albo grę bez meczu.
Kurier z torbą ucieka chodnikami; kto go powali, dostaje torbę. Rywalami są pozostali gracze; pięść wytrąca torbę pieszemu.
Wygrywa ten, kto pierwszy zdobędzie 3 rundy. Klatka sieciowa niesie wynik każdego gracza, warunek, metę i koniec meczu.
Strzałki na skraju obrazu prowadzą do torby i do rywali. Na koniec jest tablica wyniku, a po 15 s rewanż od zera.
Gdy gospodarz wyjdzie, goście zostają z ostatnią tablicą. Mecz działa na Osiedlu; w mieście przełącznik nic nie robi.

## Bot na boisku (AI-B0, v142, D90)

Gospodarz ma przycisk „Dodaj bota”: pierwszy bot atakuje, drugi staje w bramce, i tak na zmianę. Bot to zwykłe miejsce w pokoju
(`bots/pitchbot.mjs`): co krok czyta tylko klatkę, którą pokój wysłałby jego miejscu, i podaje numerowany zestaw tych samych klawiszy
(`room.input`) — niczego sam nie przesuwa. Napastnik objeżdża piłkę, ustawia się za nią na linii do bramki (do punktu w bramce
najdalej od innych aut), pcha przez piłkę; za blisko celu zawraca na trzy, a gdy stoi w miejscu, cofa się i podjeżdża z boku.
Bramkarz trzyma linię piłka–bramka 0,8 bl przed nią. Test `experiments/ai_b0_pitch_bot_test.mjs`.
