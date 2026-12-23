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

## Private login on Netlify

This project includes a Netlify Edge Function that protects the site on the server before any page or asset is served. The login page itself is public; the actual website is not served until a valid signed session cookie is present.

1. Push this folder to GitHub and import the repository into Netlify. The included `netlify.toml` configures the publish directory and edge function.
2. In Netlify, open **Site configuration → Environment variables** and add:
   - `SITE_USERNAME` = `username`
   - `SITE_PASSWORD` = `12345` (the requested starter password; change it before sharing publicly)
   - `SESSION_SECRET` = a long random secret, at least 32 characters. Generate one with `python -c "import secrets; print(secrets.token_urlsafe(48))"`.
3. Trigger a fresh deploy after setting the variables.
4. Visit the site URL. Unauthenticated visitors are redirected to `/login.html`.

The username and password are stored as Netlify environment variables, not in the website JavaScript. Sessions are signed, HTTP-only, Secure, and expire after seven days. `/ _auth/logout` (without the space) logs out the current browser.

**Security note:** `12345` is very weak and shared credentials mean anyone who knows them can enter. Use a unique, stronger password before putting the site online. This Netlify Edge Function is for Netlify deployments; Python's `http.server` does not run the authentication function and therefore is only suitable for previewing the unprotected static files locally.
