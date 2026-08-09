# AirQR Implementation Plan

## Goals
- Make the project compile and run as a functional offline transfer app.
- Fix broken imports and type errors.
- Complete core transfer logic with chunking, pause/resume, retry, integrity.

## Steps
- [x] Analyze project structure and read all relevant files
- [x] Get plan approved by user
- [x] Fix `core/qr/index.ts` imports and export types
- [x] Fix `core/transfer/index.ts` imports and complete transfer logic
- [x] Fix `core/discovery/index.ts` imports
- [x] Fix `core/connection/index.ts` broken barrel export
- [x] Fix `core/security/index.ts` broken barrel export
- [x] Fix `QRGenerator` type imports
- [x] Remove unused imports across pages (Home, Receive, Scan, QuickData)
- [x] Verify strict TS compliance (noUnusedLocals/noUnusedParameters)

## Notes
- Node.js/npm is not installed on this machine, so `npm install` and `npm run build` cannot be executed here.
- All remaining reported TS errors are exclusively due to missing `node_modules` (react, react-router-dom, uuid, qrcode.react, html5-qrcode) and the pre-existing `tsconfig.json` `baseUrl` deprecation warning.
- After installing dependencies, run `npm run build` to confirm the project compiles and `npm run dev` to run.
