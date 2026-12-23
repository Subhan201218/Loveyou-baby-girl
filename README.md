# Yukii × Zensei — A Little Universe

A responsive romantic one-page experience with a Three.js 3D heart, scroll reveals, and interactive 3D sticky notes.

## Run it

Because the 3D scene uses JavaScript modules, serve this folder from a local web server (don't open `index.html` directly):

```bash
cd yukii-zensei
python -m http.server 8000
```

Then visit `http://localhost:8000`.

No build step is required. Three.js is loaded as an ES module from jsDelivr. Google Fonts and GSAP are included as optional progressive enhancements; the core page and note interactions use browser-native APIs.

## Included

- Mobile-first responsive layout, with mobile-specific note positioning.
- Three.js extruded heart with lighting, floating particles, pointer response, and scroll-linked rotation.
- IntersectionObserver reveal animations and `prefers-reduced-motion` support.
- Tap/click sticky notes with a 3D falling/landing animation and accessible modal.
- Keyboard dismissal with Escape and focus restoration.

## Inspiration

The scroll-driven 3D storytelling direction was informed by the Webflow community's [3D scroll showcase](https://webflow.com/made-in-webflow/3d-scroll) and interactive-motion examples in [Orpetron's design roundup](https://orpetron.com/blog/10-award-winning-web-designs-with-seamless-transitions-and-flow/). This implementation is original rather than a copy of those sites.
