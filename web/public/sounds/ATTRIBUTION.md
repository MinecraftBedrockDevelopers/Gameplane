UI sound assets — provenance and licensing
==========================================

This directory ships a small, curated subset of third-party UI sounds,
served same-origin (the dashboard CSP has no media-src directive, so remote
audio origins would be blocked).

clicks/
  Source: https://github.com/joshwcomeau/button-sounds (package/assets)
  License: MIT — Copyright (c) 2026-present Josh Comeau
  Files: halo-soft.mp3, halo-shift.mp3, halo-hard.mp3
  Used as the multi-sample "click" cue: the player rotates through the
  variants so repeated presses never sound identical.

cues/
  Source: https://github.com/romainsimon/uisfx (packages/uisfx/sounds/minimal)
  Audio license: CC0 1.0 Universal (see uisfx LICENSE-AUDIO); the uisfx
  player code itself is MIT but is NOT used here — cues are played through
  the dashboard's own web/src/lib/sound.ts.
  Files: success, error, delete, open, close, toggle-on, toggle-off,
  notification, back (.mp3)

Both upstream projects are referenced from web/src/lib/sound.ts. Do not add
sounds from other sources without checking their license against the
repository's AGPL-3.0-or-later licensing.
