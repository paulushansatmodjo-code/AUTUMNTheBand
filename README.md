# AUTUMN* website

Open `index.html` to start. All pages share `styles.css`, `site.js`, `navigation.js` and `logo-boil.js`.

## What changed
- Minimal cream and navy look with one stylesheet (`styles.css`). The old `dastyles.css` and `sitemap-pages.css` are replaced.
- Navbar is floating text spread across the top. No shapes behind it. It stays readable on light and dark sections.
- The cassette is your `AUTUMN_CASSETE.png` (`assets/cassette.png` and `.webp`), on the home page and in "Take a Listen!" on The Band page.
- Fabric Grotesk is used for all text (`fonts/`). Its licence file is included.
- New: intro screen, scrolling marquee, word-by-word statement, tilting cassette, page fades, footer site map, 404 page, favicon, meta tags.

## Photos and video (added)
- `assets/photos/` holds the optimised photos (`.webp` + `.jpg`). Videos are YouTube embeds (see below); `assets/video/` only keeps the TEDx still used on the gallery carousel.
- Home hero: `hero-halloween` behind the cream logo. Photos also on The Band, Members, Photo Gallery, Live, How it started and Get Involved.
- Every title that read "AUTUMN*" now uses the logo (`.title-logo`).
- To rename the gallery captions or video titles, edit `PhotoGallery.html`.

## Things to fill in (some are marked `TODO` in the HTML)
- Testimonials and latest news on the home page
- Gig date: `data-target` in `NextGig.html` (format `2026-12-19T19:00:00`)
- Message endpoint: `MESSAGE_ENDPOINT` in `SendMap.html`
- Member names, bios and photos in `Members.html`; photos in `PhotoGallery.html`
- Recordings in `BandIntro.html`; playlist embeds in `RockstarsPlaylist.html`

## Latest update
- Interactive Digital Instruments: the words in the carousel are now your guitar, keyboard and drum images (`assets/instruments/`, `.webp` + `.png`).
- The instrument pictures and both cassette tapes share one gentle float animation (`floaty` in `styles.css`).
- Dropdown menu links are centred.
- New small touches: instrument picture bounces and strings or pads ring out when played, panels glide in, content rises in on scroll (lists and photos one by one), photos zoom on hover, dropdown links drift in, and a thin scroll-progress line runs along the top. All respect reduced-motion settings.

## Final update
- Dropdown menus are now centred exactly under their nav labels.
- Home hero: much darker photo overlay (plus a soft spotlight behind the logo) so the logo stands out.
- The thin "i": the font's lone narrow stems render lighter on screen, so "i"/"j" now borrow the next weight up (`unicode-range` faces at the top of `styles.css`).
- Photo Gallery: HDSC is now HSBC. Videos now load from YouTube (see "YouTube videos").
- Members: Nabil (Guitar, @nabilthra) is in every role as a placeholder (`assets/members/nabil.webp`). Replace per person when ready.
- New polish: frame-by-frame film grain, custom cursor, magnetic links, 3D tilt on member photos, titles rise out of a mask, glowing hero logo.

## Latest tweaks
- Member photo shows the whole cutout (no cropping). Nabil is the photo and name in every Members role and in "Send a message" (carousel, greeting and photo).
- Playlist: each slot uses the vinyl (`assets/playlist/vinyl.webp`) and is titled "Nabil's playlist". Replace the vinyl with a Spotify embed when ready.

## Floating stars and circles
- `assets/star-diff.png` is made from `Autumn_LEAF.png`. It is tinted so it looks navy on cream. The circles are plain CSS dots in the same tint.
- They roam freely over every page, hero included, drifting and wrapping round the screen edges (14 on desktop, 9 on phones). Scrolling nudges them.
- Everything uses a "difference" blend like the cursor: where shapes or the cursor overlap, the overlap flips colour. Over dark photos they show as a light tan.
- The code is at the end of `site.js`. Edit the `SHAPES` list to change how many there are and how big (`['star', 64]` or `['dot', 28]`).
- Move the cursor into one and it is pushed away (stars also spin). Click or tap near them for a burst.
- With "reduce motion" turned on in the visitor's system, they sit still.

## Particles, CTA and responsive pass
- Floating stars and circles are now hero-only: 6 on desktop, 4 on phones, slower and calmer. They live in a `.float-layer` covering the first hero section, wrap inside it, scroll away with it and pause when it is off screen. Change the `SHAPES` list at the end of `site.js` to adjust.
- CTA page: title and logo are centred as one block (`.page-hero--center`).
- Phones/tablets: tidy left-aligned mobile menu with larger tap targets, smaller countdown and hero titles, no sideways scrolling on any page (checked at 360, 390 and 820 px).

## YouTube videos
- The Photo Gallery videos are click-to-load YouTube embeds, handled by `youtube.js`. Nothing from YouTube loads until someone presses play.
- To add or change one, copy a `<figure class="yt-card">` in `PhotoGallery.html` and change the `href`, `data-yt` (the video ID), the title and the thumbnail. Use `yt-wide` for normal videos and `yt-tall` for Shorts.
