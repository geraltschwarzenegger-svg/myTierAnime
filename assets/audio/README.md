# Свои треки в ASTRAVA (`assets/audio/`)

Положи сюда свои `.mp3`, `.ogg`, `.m4a` или `.wav` файлы и добавь их в `playlist.json`:

```json
[
  { "title": "86 — Avid", "artist": "SawanoHiroyuki[nZk]", "file": "assets/audio/86-avid.mp3" },
  { "title": "Violet Evergarden — Sincerely", "artist": "TRUE", "file": "assets/audio/violet-sincerely.mp3" }
]
```

После `git push` они автоматически появятся в плеере ASTRAVA (**Настройки → Музыка и звук → Мои треки**).
Также можно загружать любые треки с компьютера прямо на сайте кнопкой **«+ Добавить свои треки»** — они сохраняются локально в браузере (IndexedDB).
