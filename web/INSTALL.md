# Mount Pocket Stage

If you are working from the game repository, run `npm install` and `npm run build:web` at the project root to prepare and test the files in `web/`. A prebuilt deployment ZIP already contains the generated modules. Use Node.js 22.2 or newer. Keep `mount.mjs`, `mount-test.mjs`, `vtubers.mjs` and `afterglow-server.mjs` together, outside the public asset directory. The two generated route modules must come from the same release.

1. Run `node mount-test.mjs` here. It uses a temporary synthetic Worker, fake identities and mocked network calls.
2. Build the host site from its source. The fresh `dist/server/index.js` must be an ES module with a literal `export default { fetch(...) { ... } }` or equivalent async method.
3. Run `node mount.mjs /path/to/fresh/dist/server/index.js` here after bundling. This replaces the local entry in place. It does not deploy anything. A repeat mount is rejected. To update or undo the mount, rebuild the host from its unmodified source.
4. Deploy the resulting build through the normal site workflow without rebuilding it again. Route `/vtubers` and its descendants to the Worker on `https://cookharder.com`. Check `/vtubers`, `/vtubers/studio`, `/vtubers/rice`, `/vtubers/afterglow` and an unrelated site page. The public games fetch release art through the Worker.

## Optional owner chat

The server-funded connection defaults to off. Players can use their own browser-compatible HTTPS endpoints even with no server secrets. Only Afterglow permits external HTTPS connections. The Worker never proxies player-supplied destinations. Leave both secrets unset unless the managed Sites ingress strips client-supplied `oai-authenticated-user-id` headers and supplies the authenticated identity itself. Never trust that header on a publicly reachable origin that bypasses Sites.

Configure `PPAPI_API_KEY` and `AFTERGLOW_OWNER_ID` only as server-side Worker secrets. Use the exact Sites user ID for the owner. Keep both values out of source, HTML, browser storage and logs. The server sends chat text and scene context to the configured model service only for authorized requests.

A GET to `/vtubers/api/talk` reports `off` with missing configuration, `signin` without identity, `denied` for a different user or `ready` for the owner. Only same-origin JSON POSTs from the owner can initiate chat. Never cache this endpoint. The games work with chat disabled.
