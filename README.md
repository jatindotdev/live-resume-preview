# jatinkumar.dev

My site. By day, software engineer at Headout. By night, small apps of my own.

The top of the page is a day and night dial. It opens at the current time in Bangalore. Drag the sun or the moon to turn the day.

A cursor shows how once, then waits with a "Drag me" tag until you drag. It stays away for the rest of that visit. Open a new tab to see it again.

## Run it

Plain HTML, CSS and two small scripts. No build.

```sh
bun serve.ts
```

Then open http://localhost:4321

## Where things are

- `index.html`: the home page
- `cv.html`: the résumé page, at `/cv`
- `css/site.css`: shared styles and the dial's layout
- `js/day.js`: the clock, the sky's colours and dragging
- `images/apps/`: real captures of each app, sized to the pixels they are shown at (`@2x`, `@3x`)
- `images/card.png`: the link preview
- `js/move.js`: the motion between the home page and the résumé
- `resume/`: the résumé's words, look and builder
- `files/jatin-resume.pdf`: the résumé download (written by the builder)
- `vercel.json`: clean URLs and security headers

## Change the résumé

Everything is in `resume/resume.json`. Edit it, then write the page and the PDF:

```sh
bun install
bun run resume
```

- Commit `cv.html` and `files/jatin-resume.pdf` along with your edit. The live site has no build.
- `**bold**` and `[words](https://link)` work in the text.
- It warns you if the PDF runs past one page.
- `bun run resume --check` fails if the page or the PDF is out of date.
- The PDF's look is in `resume/resume.typ`, made with [Typst](https://typst.app).

## Credits

Type is [Anek Latin](https://github.com/EkType/Anek) by Ek Type, under the SIL Open Font License (`fonts/anek-latin-OFL.txt`).

The PDF uses [XCharter](https://ctan.org/pkg/xcharter), based on Bitstream Charter (`resume/fonts/LICENSE.txt`).
