# Clothing combinations

Menswear colour matching: 65 colours of formal pants, chinos, jeans and track pants with 325 shirt and top pairings, shoes for every outfit, suits and jackets, office-occasion sorting, a shirt finder with match percentages, accessories, traditional wear (kurta saya, pehran) and party wear. Installable as an app (PWA) and works offline.

## Free hosting on GitHub Pages

1. Upload everything in this folder to the `main` branch (keep the hidden `.github` folder).
2. Repo **Settings > Pages > Source: GitHub Actions**.
3. Every push to `main` builds and publishes the site. First build takes about two minutes. The site appears at `https://<user>.github.io/<repo>/`.

GitHub Pages and Actions are free for public repositories.

### Simpler option, no build

The `docs/` folder holds a ready-built copy. Choose **Settings > Pages > Deploy from a branch > `main` / `/docs`** instead. Run `pnpm build && rm -rf docs && cp -r dist docs` after changes to refresh it.

## Work on it locally

    pnpm install
    pnpm dev      # preview
    pnpm build    # output in dist/

## Where things are

- `src/lib/data.ts` - trouser and shirt colours and pairings
- `src/lib/bottoms.ts` - which colours are formal pants or chinos, and what each type can be worn with
- `src/lib/shoes.ts` - shoe styles, colours, recommendations and the shoe guide
- `src/lib/art.ts` - the folded clothes and shoes artwork; `src/lib/figure.ts` - the illustrated man
- `src/lib/look.ts` - turns a visitor's choices into a complete outfit
- `src/lib/outfit.ts` - colour codes and jacket rules
- `src/pages/` and `src/lib/accessories.ts`, `traditional.ts`, `party.ts` - the style pages and their palettes, presets and tips
- `src/lib/occasions.ts` - which combinations count as daily office, meetings, party or picnic
- `src/App.tsx` - menu bar, routes, builder and section pages
- `public/` - PWA manifest, offline service worker and icons
