# Obrazová kronika Havlíčkova Brodu – web

Statický web připravený pro GitHub Pages. Žádný backend, žádná databáze – jen HTML, CSS a JavaScript. Mapa běží na Leaflet.js a OpenStreetMap.

## Soubory

- `index.html` – hlavní stránka (úvod, mapa, přehled položek, detail domu)
- `style.css` – vzhled webu
- `data.js` – všechna data: 35 položek, kapitoly, GPS, texty a zdroje
- `app.js` – filtry, vyhledávání, detail, lightbox a mapa
- `images/` – fotky pojmenované podle položek, např. `01-stara-radnice-87-1.jpg`

## Jak web zapnout na GitHub Pages

1. Založ si účet na [github.com](https://github.com), pokud ho ještě nemáš.
2. Vpravo nahoře klikni na **+** → **New repository**. Název třeba `kronika-havlickova-brodu`, viditelnost **Public**, vytvoř tlačítkem **Create repository**.
3. Na stránce nového repozitáře klikni na **uploading an existing file** (nebo **Add file → Upload files**).
4. Přetáhni sem **obsah** složky `kronika-web` – tedy soubory `index.html`, `style.css`, `data.js`, `app.js`, `README.md` a celou složku `images`. Důležité: `index.html` musí být v kořenu repozitáře, ne uvnitř další složky.
5. Dole klikni na **Commit changes**.
6. Jdi do **Settings → Pages**. U **Source** nech **Deploy from a branch**, větev **main** a složku **/ (root)**, ulož tlačítkem **Save**.
7. Za minutu až dvě bude web živý na adrese `https://tvoje-jmeno.github.io/kronika-havlickova-brodu/` – přesnou adresu ti GitHub ukáže v Settings → Pages. Tu pak můžeš posílat komukoli.

## Kam nahrát nové fotky

Fotky patří do složky `images/`. Pojmenuj je podle položky, například pro Kašičkovský dům čp. 174:

- `13-kasickovsky-dum-174-1.jpg` (hlavní fotka)
- `13-kasickovsky-dum-174-2.jpg` (detail)

Pak v `data.js` u dané položky uprav seznam `photos` – nahraď zástupný obrázek novými cestami a popisky (`alt`). Stejně tak u domu čp. 152 (položka 22). Na GitHubu to uděláš přes **Add file → Upload files** do složky `images` a úpravu `data.js` přes tužku (Edit) u souboru, nakonec vždy **Commit changes**.

Tip: fotky před nahráním zmenši na šířku kolem 1600 px, web se bude načítat rychleji. Stávající fotky tak už upravené jsou.

## Jak přidat nový dům

V `data.js` zkopíruj jeden objekt položky v poli `items`, změň číslo, název, kapitolu, GPS souřadnice, fotky a texty. Do HTML ani do `app.js` sahat nemusíš – karta, špendlík na mapě i detail se vytvoří samy.

## Kredit

Fotky: Zdeněk, prosinec 2026. Zdeňkovi při kronice pomáhal Ronny. Mapa © přispěvatelé OpenStreetMap.
