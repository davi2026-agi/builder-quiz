# Localization and regional release

Initial locale coverage is Simplified Chinese, English, Arabic, Spanish, Japanese and Korean. All player-facing text should use translation keys; do not hard-code Chinese strings in new UI scenes.

- Arabic: enable right-to-left layout at the scene/UI layer; verify numerals, punctuation and text shaping on real devices.
- Store listings: prepare localized title, short description, long description, screenshots, support URL and privacy policy for each launch market.
- Economy: use server-side product/catalog configuration; never assume one currency or tax treatment across countries.
- Compliance: review age rating, privacy, consumer protection, ads consent and digital-purchase rules for each distribution territory before enabling monetization.
- Fallback: unsupported locales must fall back to English, then to the translation key.
