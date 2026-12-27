# Galet

Morning and night skincare routines, with guided gua sha, massage and face exercises, made for iPhone and computer. *Galet* is French for a smooth pebble, like the stone.

- `products.js`: product types, their usual place in a routine, how the type is read from a name, and the bottles drawn on the shelf
- `moves.js`: the 22 movements (drawing, timing, cues, instructions), and the session builder (goal + minutes)
- `face.js`: the face, hands and stone that demonstrate them
- `app.js`: screens, schedules, guided routine and saving
- `style.css`: appearance
- `sw.js`, `manifest.webmanifest`: home screen install and offline use

There is no build step: the files are served as they are. To try it locally, run `python3 -m http.server` and open `http://localhost:8000`.

Products, routines and history stay in the device's browser. Face photos too: they are kept in IndexedDB, never sent anywhere, and are not part of the backup code.
