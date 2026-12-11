# Production game core

This workspace is the first productionization layer for the existing playable prototype. It does not replace `../game.js`.

## Targets
- WeChat Mini Game: WeChat login/share/payment adapters.
- Android: Cocos Creator Android build and Google Play billing adapter.
- iOS: Cocos Creator iOS Xcode export and StoreKit adapter.

## Architecture
- `src/types.ts`: versioned player/save contracts.
- `src/platform.ts`: platform service boundary; real platform SDKs must be injected by each native/mini-game build.
- `src/save-service.ts`: validated local save loading and schema versioning.
- `src/game-rules.ts`: shared economy, decoration and progression rules.
- `src/i18n.ts`: initial Chinese, English, Arabic, Spanish, Japanese and Korean strings.

## Verification
Run `npm install` then `npm run typecheck` in this directory.

## Release gates still required
1. Integrate the shared modules into a Cocos Creator 3.8+ scene project and replace prototype emoji/primitive art with licensed original assets.
2. Implement and test WeChat, Google Play Billing and Apple StoreKit adapters using the owner's developer accounts.
3. Add a trusted backend for account identity, cloud saves, server-authoritative currency, orders, social graph and moderation. Never trust client-supplied purchase or currency results.
4. Complete accessibility, device/performance, privacy, age-rating, localization and store listing checks.
5. Produce signed WeChat upload, Android AAB and iOS Xcode archive; run device tests and submit each store review.

No platform binary is produced by this TypeScript core alone. Store credentials, signing certificates, paid developer enrollment and review must be supplied/handled by the account owner.
