# Prototype filters — HCI explainer

A no-build single-page app for explaining Youn-Kyung Lim, Erik Stolterman, and Josh Tenenberg's 2008 HCI paper, “The Anatomy of Prototypes: Prototypes as Filters, Prototypes as Manifestations of Design Ideas.”

The page turns the paper's five filtering dimensions into sliders:

- Appearance
- Data
- Functionality
- Interactivity
- Spatial structure

Each slider updates the same on-screen dashboard prototype in real time, making the paper's central point tangible: a prototype is useful because it selectively filters what a design team can examine.

## Local preview

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## GitHub Pages

This repo is designed for GitHub Pages from the `main` branch root. No build step is required.
