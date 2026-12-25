# El hiper foco de Nes

Quince juegos tranquilos de palabras, lógica y cultura. Cada nivel es un día del calendario, desde el 1 de septiembre de 2026, y se abre uno nuevo cada día.

## Ponerla en marcha

```
npm install
npm run dev
```

`npm run build` genera la versión para publicar en `dist/`.

## Dónde está cada cosa

- `src/data/`: el contenido. Para añadir palabras, `banco.js`; grupos, `grupos.js`; refranes, `frases.js`; fechas, `timeline.js`; datos para comparar, `magnitudes.js`.
- `src/data/juegos.js`: nombres, descripciones y orden de la portada.
- `src/utils/generadores.js`: crea los puzles de cada nivel a partir de una semilla.
- `src/utils/calendario.js`: qué día es cada nivel y cuáles están abiertos.
- `src/games/`: la pantalla de cada juego.
- `src/index.css`: los colores de los tres ambientes.
- `src/utils/progreso.jsx`: niveles, rachas, retos y cuentas (Supabase, tabla `perfiles_progreso`).
