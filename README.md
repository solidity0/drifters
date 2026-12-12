# FREQOS — whitelist

Whitelist site for FREQOS. Visitors play with the real FREQOS generator (Verify your X account), get their own piece, and apply with their wallet address, X handle, Discord username and a short answer. Applications go to a Google Sheet.

Setup (Google Sheet, settings, renaming, custom domain): see [SETUP.md](SETUP.md).

## Files

| File | What it is |
|---|---|
| `index.html`, `style.css` | The page |
| `config.js` | Name, Sheet URL, links, form question |
| `play.js` | The FREQOS interaction |
| `engine.js` | The FREQOS art engine (from the generator hub) |
| `app.js` | Piece card, image saving, application form |
| `apps-script.gs` | Google Apps Script that writes applications to the Sheet |

Plain static files. No build step.
