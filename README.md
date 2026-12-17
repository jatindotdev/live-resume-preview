# jatinkumar.dev

My site. By day, software engineer at Headout. By night, small apps of my own.

The top of the page is a day and night dial. It opens at the current time in Bangalore. Drag the sun or the moon to turn the day.

A cursor shows how once, then waits with a "Drag me" tag until you drag. It stays away for the rest of that visit. Open a new tab to see it again.

## Run it

Plain HTML, CSS and one script. No build, nothing to install.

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
- `files/jatin-resume.tex` and `.pdf`: the résumé download
- `vercel.json`: clean URLs and security headers

## Change the résumé

1. Edit `files/jatin-resume.tex` and compile it to `files/jatin-resume.pdf`.
2. Make the same change in `cv.html`.

## Credits

Type is [Anek Latin](https://github.com/EkType/Anek) by Ek Type, under the SIL Open Font License (`fonts/anek-latin-OFL.txt`).
