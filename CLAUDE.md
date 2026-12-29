# Wilderness Uncut

Tour management app for a luxury wilderness tour operator. Currently at the HTML prototype stage.

- Product decisions live in `spec/`, starting at `spec/00. index.md`. Update the relevant file in the same turn as any change.
- `html_prototype/` is plain HTML, CSS and JS: no build step, no dependencies, one physical page per screen.
- All writes go through `W.commit`, `W.update` or `W.insert` in `core.js`, so the audit log stays complete. Render with the auto-escaping `W.h` template.
- This repository is public. Never add real guests, passports, contacts or prices paid.
