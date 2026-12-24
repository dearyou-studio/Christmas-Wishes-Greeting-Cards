# Dear You: Christmas letters and greeting cards

An illustrated Christmas experience from Dear You. A letter arrives by robin post, opens, and leads to a snow globe, a wish tree and a card studio.

## Pages

- `index.html`: a sealed letter. Break the seal, read the note, change the words, share it.
- `winter.html`: a snow globe you can drag and shake, with three worlds inside and a music box.
- `wishes.html`: a tree of wishes. Pick one, or hang your own.
- `create.html`: the card studio. Write a message, choose a picture and a mood, then share or save the card.

## How it is put together

- `dear-you-art.js`: every illustration on the site, drawn as SVG in code. Colours are at the top of the file. Page scenes follow the light and dark themes, and card pictures come in three palettes.
- `dear-you-pages.css`: the shared look. `card-studio.css` adds the studio.
- `dear-you-pages.js`: theme, chimes, snowfall, saved messages and share links.
- `dear-you-logo-data.js`: the logo in a form that can be drawn onto saved cards.

## Good to know

- Messages are stored in the visitor's browser and travel only inside the links they share.
- Uploaded pictures stay in the browser. They appear in the saved image, not in the shared link.
- The snowflake button pauses the snow and looping animation. Visitors whose device asks for reduced motion get a still version.
- The typefaces (Caprasimo, Caveat, Figtree) load from Google Fonts, with system fonts as a fallback.

## Run locally

Open `index.html` in a browser. There is no build step. Share links need the site to be hosted.

## Deploy

This is a static site. It can be hosted on GitHub Pages, Netlify, or another static web host. For GitHub Pages, publish the repository's `main` branch from the repository root.
