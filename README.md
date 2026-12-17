# Live Resume Preview

Share your résumé as a link. People see the PDF right away, and can download it.

It's plain HTML, CSS and one script. There's nothing to build.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/jatindotdev/live-resume-preview)

## Make it yours

1. Use the button above, or fork this repo.
2. Replace `files/resume.pdf` with your résumé.
3. Replace `images/profile.svg` with your photo. If it's a different file type, change the name in `index.html` too.
4. Change "Sam Rivera" and "Software Developer" in `index.html`.

Sam Rivera and the sample résumé are made up.

A public repo shows everything in your PDF to everyone, and keeps old versions in its history. Leave out your phone number and address if you don't want them public.

## What it does

- Fits the page to any screen, and zooms.
- Text can be selected and links can be clicked.
- Light and dark, following the system or your choice.
- One button downloads the PDF.

It uses [pdf.js](https://mozilla.github.io/pdf.js/), loaded from a pinned CDN version.

## Run it on your computer

```sh
npx serve
```
