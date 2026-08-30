# TrashMon Go — Web Restore Verification Notes

Dato: 2026-08-30

## Anvendte rettelser (fra WEB_RESTORE_HANDOFF.pdf)
1. `app/index.tsx`: erstattet async gatekeeper/ActivityIndicator med:
   `import WelcomeScreen from "./welcome"; export default WelcomeScreen;`
2. `app/welcome.tsx`: `useAudioPlayer(...)` flyttet ud af top-niveauet af
   `WelcomeScreen` og ind i underkomponenten `WelcomeAudioControls`, som kun
   mountes efter `isMounted === true` (useEffect i browseren).
3. `tests/root-route.test.ts`: genskabt regressionstest (4 tests, alle passerer).

## Validering
- `pnpm exec vitest run tests/root-route.test.ts` → 4/4 PASSED
- `pnpm exec tsc --noEmit` → exit 0 (ingen fejl)

## Preview-verificering
- Preview-URL: https://8081-iwt9p0vyah1w6g3malmg7-415ad1b4.us2.manus.computer
- Velkomstskærm: "TrashMon Go" + dansk velkomsttekst synlig ✓
- "Start Eventyr 🚀"-knap synlig ✓
- Klik på Start Eventyr → spilfaner åbnet ✓
  - Faner verificeret: Hjem, Samling, Monstersamling, Scan, Aflever skrald, Profil
  - Scan-side: "Scan skrald" + "Vælg billede" ✓
  - Monstersamling: alle 11 TrashMons med billeder (Titanox, Glitter, Toyzilla,
    Mr. Green, Shredder, Plastico, Sparky, KludeMon, RubberMon, Crunchy, Kong Skrald) ✓
  - Aflever skrald: "Du har ingen dubletter endnu..." (duplicate-only) ✓
  - Profil: XP, milepæle, achievements, miljøpåvirkning ✓
- Ingen "Audio is not defined", ingen blank skærm, ingen endeløs spinner ✓
- Ingen maintenance-side ✓

## Permanent domæne
- https://trashmongo-xff7nsua.manus.space → HTTP 503 "Site under maintenance"
- Kræver reaktivering via web-Publish-flowet.
