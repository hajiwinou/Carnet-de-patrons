# Patch 99 — Identité visuelle des thèmes

## Modifications
- Cartes de thèmes enrichies avec un motif SVG original propre à chaque univers : Rose Pixel, Baroque, Frutiger Aero, Ethereal, Ethereal nuit et Circus.
- Suppression des pseudo-éléments décoratifs éventuels dans l'en-tête Réglages (`.dos-pagehead::before/after`) afin de retirer l'illustration parasite.
- Micro-animations discrètes à l'apparition, au survol et à la sélection.
- Respect de `prefers-reduced-motion` pour limiter les animations si l'utilisateur le demande.
- Cache du service worker incrémenté pour forcer le chargement des nouveaux fichiers.

## Fichiers modifiés
- `app.js`
- `theme/components.css`
- `sw.js`

Aucune donnée utilisateur, base IndexedDB, structure de stockage ou logique métier n'a été modifiée.
