# Mors Dag Wordle

En enkel Wordle-klon med ett enda ord: `MAMMA`.
Den ar byggd som en statisk sida och funkar bra med GitHub Pages.

## Lokalt

Krav: Node.js (for testscript) och Python 3 (for enkel lokal server).

```bash
npm test
npm start
```

Oppna sedan `http://localhost:4173` i webblasaren.

## Ordlista for tillatna gissningar

Spelet validerar nu varje gissning mot `data/SAOL13_AND_14_5bokstaver_sv.txt`.
Skapa filen med:

```bash
grep -E '^[A-Za-zÅÄÖåäö]{5}$' data/SAOL13_AND_14.txt > data/SAOL13_AND_14_5bokstaver_sv.txt
```

## Publicera via GitHub Pages

1. Pusha projektet till ett GitHub-repo.
2. Ga till **Settings -> Pages**.
3. Under **Build and deployment**, valj:
   - **Source**: `Deploy from a branch`
   - **Branch**: `main`
   - **Folder**: `/ (root)`
4. Spara. Din sida publiceras pa:
   - `https://<ditt-anvandarnamn>.github.io/<repo-namn>/`

## Anpassa ordet

Andra `TARGET_WORD` i `src/game.js` om du vill byta ord.


