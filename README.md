# ✈ Lacné letenky

Osobná stránka na hľadanie najlacnejších leteniek **Ryanair** a **Wizz Air**:

- viac letísk odletu aj príletu naraz (napr. BTS + VIE + BUD → Barcelona)
- celé krajiny ako cieľ (napr. „Taliansko – všetky letiská“) alebo **Kamkoľvek** (iba Ryanair)
- jednosmerná alebo spiatočná letenka s **počtom nocí od – do**
- návrat môže byť na iné letisko (tam z BUD, späť do BTS)
- kombinácia aeroliniek (tam Ryanair, späť Wizz Air)
- filter dní odletu, max. ceny, počtu cestujúcich
- výsledky zoradené od najlacnejšej, s odkazom rovno na rezerváciu a na Skyscanner
- keď Wizz Air zablokuje načítanie cien, stránka to jasne napíše a pri trasách dá aspoň odkaz na wizzair.com

Ceny sú za najlacnejší tarif (iba malá taška pod sedadlo) za 1 osobu.

## Ako to funguje

| Časť | Kde beží | Prečo |
|---|---|---|
| Stránka (`index.html`, `app.js`, `style.css`) | GitHub Pages | Ryanair povoľuje volanie priamo z prehliadača |
| Proxy pre Wizz Air (`worker/worker.js`) | Cloudflare Workers (zadarmo) | Wizz Air volanie z prehliadača nepovolí |

Bez proxy stránka funguje tiež, iba pri Wizz Air ukáže namiesto cien odkazy na wizzair.com.

## Nastavenie Wizz Air proxy (cca 5 minút)

1. Prihlás sa / zaregistruj na <https://dash.cloudflare.com> (účet zadarmo).
2. V menu vľavo **Compute (Workers) → Workers & Pages → Create → Create Worker** (šablóna „Hello World“).
3. Pomenuj ho napr. `letenky-proxy` a klikni **Deploy**.
4. Klikni **Edit code**, zmaž celý obsah a vlož obsah súboru [`worker/worker.js`](worker/worker.js). Klikni **Deploy**.
5. Skopíruj adresu Workera (napr. `https://letenky-proxy.tvoje-meno.workers.dev`).
6. Na stránke klikni **⚙ Nastavenia**, vlož adresu a ulož.
   Alebo ju natrvalo zapíš do [`config.js`](config.js) (`wizzProxyUrl`).

*Voliteľne:* vo Workeri v **Settings → Variables** pridaj `ALLOWED_ORIGIN` = adresa tvojej stránky
(napr. `https://tvoje-meno.github.io`), aby proxy nemohol používať nikto iný.

## Upozornenie

Stránka používa neoficiálne verejné rozhrania Ryanair a Wizz Air, ktoré sa môžu kedykoľvek zmeniť.
Je určená na **osobné použitie** s rozumným počtom vyhľadávaní. Ceny sa môžu líšiť od ceny pri rezervácii.
