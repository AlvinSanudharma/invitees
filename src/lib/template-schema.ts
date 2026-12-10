export const DEFAULT_CONTENT_SCHEMA = {
  "$schema": "invitees.template-content/v1",
  "version": 1,
  "fields": [
    { "key": "couple.partnerOneName", "label": "Nama pasangan 1", "type": "text", "required": true, "maxLength": 80 },
    { "key": "couple.partnerTwoName", "label": "Nama pasangan 2", "type": "text", "required": true, "maxLength": 80 },
    { "key": "couple.shortBio", "label": "Kata pembuka", "type": "textarea", "required": false, "maxLength": 500 },
    { "key": "hero.image", "label": "Foto hero", "type": "image", "required": false },
    { "key": "countdown.enabled", "label": "Tampilkan countdown", "type": "boolean", "default": true },
    { "key": "countdown.eventDate", "label": "Tanggal countdown", "type": "datetime", "required": true },
    { "key": "events.ceremony.enabled", "label": "Tampilkan akad", "type": "boolean", "default": true },
    { "key": "events.title", "label": "Judul acara", "type": "text", "required": false, "maxLength": 120 },
    { "key": "events.date", "label": "Tanggal acara", "type": "date", "required": false },
    { "key": "events.time", "label": "Waktu acara", "type": "time", "required": false },
    { "key": "events.ceremony.date", "label": "Tanggal akad", "type": "date", "required": false },
    { "key": "events.ceremony.time", "label": "Waktu akad", "type": "time", "required": false },
    { "key": "events.ceremony.timezone", "label": "Zona waktu akad", "type": "timezone", "default": "Asia/Jakarta" },
    { "key": "events.ceremony.venue", "label": "Lokasi akad", "type": "text", "required": false, "maxLength": 160 },
    { "key": "events.ceremony.address", "label": "Alamat akad", "type": "textarea", "required": false, "maxLength": 300 },
    { "key": "events.ceremony.mapUrl", "label": "Link peta akad", "type": "url", "required": false },
    { "key": "events.reception.enabled", "label": "Tampilkan resepsi", "type": "boolean", "default": true },
    { "key": "events.reception.date", "label": "Tanggal resepsi", "type": "date", "required": false },
    { "key": "events.reception.time", "label": "Waktu resepsi", "type": "time", "required": false },
    { "key": "events.reception.timezone", "label": "Zona waktu resepsi", "type": "timezone", "default": "Asia/Jakarta" },
    { "key": "events.reception.venue", "label": "Lokasi resepsi", "type": "text", "required": false, "maxLength": 160 },
    { "key": "events.reception.address", "label": "Alamat resepsi", "type": "textarea", "required": false, "maxLength": 300 },
    { "key": "events.reception.mapUrl", "label": "Link peta resepsi", "type": "url", "required": false },
    { "key": "gallery.images", "label": "Galeri foto", "type": "imageList", "required": false, "maxItems": 20 },
    { "key": "loveStory.enabled", "label": "Tampilkan love story", "type": "boolean", "default": false },
    { "key": "loveStory.title", "label": "Judul love story", "type": "text", "required": false, "maxLength": 120 },
    { "key": "loveStory.body", "label": "Isi love story", "type": "richText", "required": false, "maxLength": 5000 },
    { "key": "gift.enabled", "label": "Tampilkan hadiah digital", "type": "boolean", "default": false },
    { "key": "gift.bankAccounts", "label": "Rekening hadiah", "type": "bankAccountList", "required": false, "maxItems": 5 },
    { "key": "location.enabled", "label": "Tampilkan lokasi", "type": "boolean", "default": true }
  ]
} as const;

export const DEFAULT_THEME_CONFIG = {
  "$schema": "invitees.template-theme/v1",
  "colors": {
    "primary": "#165DFF",
    "primaryHover": "#0E4BD9",
    "foreground": "#080C1A",
    "secondary": "#6A7686",
    "background": "#FFFFFF",
    "surface": "#F7F8FB",
    "muted": "#EFF2F7",
    "border": "#E8ECF2",
    "success": "#30B22D",
    "error": "#ED6B60"
  },
  "typography": {
    "fontFamily": "Lexend Deca",
    "headingWeight": 700,
    "bodyWeight": 400,
    "headingLineHeight": 1.15,
    "bodyLineHeight": 1.6
  },
  "layout": {
    "maxWidth": "1200px",
    "contentPadding": "24px",
    "sectionSpacing": "96px",
    "mobileBreakpoint": "768px"
  },
  "radius": {
    "small": "8px",
    "medium": "16px",
    "large": "24px",
    "pill": "999px"
  },
  "components": {
    "buttonStyle": "pill",
    "cardShadow": "0 16px 40px rgba(8, 12, 26, 0.08)",
    "imageRadius": "16px",
    "overlayOpacity": 0.35
  }
} as const;
