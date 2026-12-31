# Czcionki gry — źródło (D1287)

Pliki `*.woff2` są bez zmian z paczek npm Fontsource (te same kroje co w Google Fonts), tylko odmiany
używane przez strony (normal), podzbiory `latin` i `latin-ext`. Licencja: SIL Open Font License 1.1 — tekst przy każdym kroju (`OFL-*.txt`,
plik `LICENSE` paczki). `fonts.css` to reguły `@font-face` z plików CSS paczek, z adresem pliku zmienionym na lokalny. Odtworzenie:
`npm pack <paczka>@<wersja>` dla trzech paczek, potem `node experiments/vendor_fonts.mjs <folder z paczkami>`; sprawdzenie: `--check`.

| krój | paczka | integrity |
|---|---|---|
| Space Grotesk | `@fontsource/space-grotesk@6.0.1` (https://registry.npmjs.org/@fontsource/space-grotesk/-/space-grotesk-6.0.1.tgz) | `sha512-wnAy4EByT3+hvfRbGhoFWUJqwiypadw+KqMK6OBS/qz+NhKRYKG5zIiEzCHrCsADFgDN9tQuk75Y9CB0Pqws1A==` |
| Inter | `@fontsource/inter@6.0.1` (https://registry.npmjs.org/@fontsource/inter/-/inter-6.0.1.tgz) | `sha512-OEfXjNhEHDwkhyLHPWjk3ru0vV65JPP8eL5ga9n28bENQk7YPkkSOzcHwOkuFECruvrKhT1j0a7ezGOVhdIGwg==` |
| IBM Plex Mono | `@fontsource/ibm-plex-mono@6.0.1` (https://registry.npmjs.org/@fontsource/ibm-plex-mono/-/ibm-plex-mono-6.0.1.tgz) | `sha512-toZqdB27XPNgxVFgI9Tb+plJW+bYpppIKFObbFZCG31Vf5RC3e5xvRK1n7vxTTVGf3Z7qfHvFmTZ/GaawWpY5w==` |

| plik | rozmiar (B) | SHA-256 |
|---|---|---|
| OFL-SpaceGrotesk.txt | 4402 | c6dec685825f73b18c20926fddc65e8315642e12986f15db0699170940a09efc |
| space-grotesk-latin-ext-500-normal.woff2 | 10692 | 8292f663770f3e95ce3954be7a3329e33c1689ffc8c0648c59b636d922a4935f |
| space-grotesk-latin-500-normal.woff2 | 14812 | 9105c6ab2d4daeff1f0aa487ea33f02dc68cd1fc469aab6c4917877f241deab7 |
| space-grotesk-latin-ext-700-normal.woff2 | 10280 | cae96fbb6447c3b4bb318491cd3c43dcbf75577df8ae7c02e2d99a3a79ecace7 |
| space-grotesk-latin-700-normal.woff2 | 14272 | 33d055773b9cbf6fa9efb87dde5eb1605dcf24de375a1ed578d103219dabd095 |
| OFL-Inter.txt | 4377 | 5b9321a4298cfeb6b34354164a1c3afc3db114569984c502b9b35d988fd58c57 |
| inter-latin-ext-400-normal.woff2 | 31544 | 584414dc31341ed8443277f6aedcde91ed2b55d19b97604418747b7a5f7d07f5 |
| inter-latin-400-normal.woff2 | 23184 | 08cda4409b33df8ec06d085f3fba5631df7721043a255907dfbd26de967c59e2 |
| inter-latin-ext-500-normal.woff2 | 32644 | d61bfe22835d2a6434426027cd6e1df985208eb4c2bbebf426559520ae66262f |
| inter-latin-500-normal.woff2 | 23924 | d7e8778c4f1ea16acf0f62abee75800334b2e7aaffbc0f0a4f8110ecbf8dbf9f |
| inter-latin-ext-600-normal.woff2 | 32736 | ffb43dac9f10b2d5e3d0e7dfbbaae3d212cfb5c6266585aa56356ce3d1ff8955 |
| inter-latin-600-normal.woff2 | 24036 | feee3c632557d09f868113a4f8bad0c06255e6c9d0fd9294e8e07635f0d891c6 |
| OFL-IBMPlexMono.txt | 4363 | 37784b44044a4ffd9256702b7c0982c37e5c8887ba90c6dca0479aea93dc898d |
| ibm-plex-mono-latin-ext-400-normal.woff2 | 12112 | 551db3bf9d398498cede7159f1e25bba04d9cc545a17cf07aba07e635533a89f |
| ibm-plex-mono-latin-400-normal.woff2 | 14672 | 8e78b2a9c6e08d97f5a6b1a8a3d1fd6859ee314e52eb23e5097e108e41128dbc |
| ibm-plex-mono-latin-ext-500-normal.woff2 | 12208 | 3e032ecd524c884778b85a7f9209bafe0d514cc449d2ec42a810fa51dea576d5 |
| ibm-plex-mono-latin-500-normal.woff2 | 15120 | 4ae77c15808b998b83d3927645b467fd8e6da04a11394f33477a37dac67a99fd |
