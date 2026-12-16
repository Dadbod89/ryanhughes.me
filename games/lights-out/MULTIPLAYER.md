# Lights Out v0.2.3 — multiplayer deployment

## What changes

The existing game build now includes the four heroes, Dessa's laboratory co-op mission, Super Dad's redesigned casual clothing, Bengals-inspired cap and beard, and a simplified menu. The original campaign, assets and existing save handling are retained. Online rooms allow one host and at most two guests. The host simulates the game; the Worker relays WebSocket messages through a per-room SQLite-backed Durable Object.

The same-origin endpoint is /lo-room/*; other routes continue serving existing static assets. No account, microphone, public matchmaking, TURN server or third-party signaling is required for hosted rooms. Room codes are randomly generated (12 characters); links use a URL fragment so the invite is not part of an HTTP page request. The relay must still process the room code for WebSocket routing. Share invites privately with known friends; a code is a bearer invite, not an authenticated identity. No game messages are deliberately persisted. Cloudflare may retain infrastructure logs according to account settings. Connections and message rates are bounded per room/socket; consider Cloudflare rate limiting for public abuse and review account usage limits. Active games send frequent state messages and may incur Cloudflare charges.

## Review and local verification

From the repository root:

    npm ci
    node --test workers/lights-out.test.mjs
    npm run build
    npm run deploy:check
    npx wrangler dev --local

Open the local URL printed by Wrangler at /games/lights-out/ in three separate browser tabs. Host a room, copy its invite link, and open it in the other tabs. Check three unique heroes, guest inputs, shared objectives, boss damage and victory, a fourth player being rejected, and disconnect/replay behavior. Check an ordinary website page and an unknown URL (404). The mocked Node protocol tests are not a substitute for this integration test. The host must keep the game tab open; refreshing or closing it ends the session. No reconnect or late join to an active mission yet.

At 320 and 360 pixels wide, tap Special and Use in the lab. Both buttons should fit on screen. Check that mute and fullscreen work during the mission on desktop and mobile.

Open a full room’s invite and check that the room-full message stays visible. Remove a player and check that they see why they left and can no longer pick a hero. Close the room and open its invite again. The game should say it can’t find the room.

## Deployment (Ryan only)

Review the added Durable Object binding and initial migration, Cloudflare account plan/quotas, and existing Worker settings. Once satisfied, merge the PR and use the normal workflow:

    npm ci
    npm run build
    npm run deploy:check
    npm run deploy

Verify /lo-room/health returns {"version":"LO022","relay":true}. Open https://ryanhughes.me/games/lights-out/ in Chrome or Edge. Host, select Copy invite link, and have two friends on separate networks join. Do not claim live internet play is verified until this passes.

If needed, roll back the Worker deployment or revert game/client routing changes following Cloudflare's migration guidance; don't delete the Durable Object class/migration blindly. The old standalone build remains playable offline.

## Testing limitations

The standalone v0.2.2 page and new script were checked locally; the room routing/cap/authorization/closure/size/rate-limit protocol tests use runtime doubles. Real Cloudflare deployment, real WebSocket integration and cross-household play require maintainer verification. No full campaign regression test was run for this revision.
