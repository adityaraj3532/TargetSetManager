# TargetSet

[Open TargetSet](https://targetset-planner-ar3532.leafymonk16.chatgpt.site). Sign in with ChatGPT. Each visitor gets a private planner and a separate shared planner.

## Share with one friend

1. Grant your friend viewer access to the Site through its sharing settings. Site access alone doesn't grant access to your planners.
2. Choose **My shared planner** and **Invite friend**. Send the code privately. It works once within 24 hours. Creating another code invalidates the first.
3. Your friend opens the same site and selects **Join planner**. You can both edit the shared tasks, daily checks, targets and notes. Select **Revoke access** to end sharing. The owner keeps the data.
4. Wait for **Saved online** before leaving. Changes refresh every ten seconds when the planner is visible and notes aren't focused. If edits conflict, download your draft and reload before reapplying changes.

## Existing local users

Run `npm run dev` and open http://localhost:3000 with the same browser profile and address used previously. Choose **Download backup**. In the hosted private planner choose **Import backup**. This replaces its contents. Keep the JSON file private.

## Development

Use Node.js 24 or newer. Run these commands in the repository folder.

```sh
npm install
npm run dev
```

Open http://localhost:3000 for the local planner. Stop any previous Python server on that port first. Use the same localhost URL as before to keep your browser data. Run `npm test` for database and packaging checks. Run `npm run build` to generate the portable file `dist/TargetSet.html` and hosted Worker bundle.

- `src/app.js` handles tasks, completion, targets and rendering.
- `src/storage.js` handles sync, sharing, backups and installation.
- `src/ui.js` defines icons, dates and display helpers.
- `src/styles.css` controls layout and appearance.
- `server.mjs` serves the local planner. Cloud sharing runs on the hosted Worker.
- `worker.mjs` and `drizzle/0001.sql` implement the hosted API and database schema.


The standalone index.html uses local storage. Node 24 runs `node test.mjs` for SQLite access tests and `node build.mjs` to bundle the hosted Worker. The hosted app requires a Sites D1 binding named DB, the SQL migration in drizzle, and trusted Sites authentication headers supplied by the gateway. Never expose this Worker directly to client-supplied identity headers. Deployments are separate from GitHub pushes.

## Offline installation

Open [TargetSet Offline](https://targetset-planner-ar3532.leafymonk16.chatgpt.site/offline) while connected. Wait for **Ready offline**, then use **Install app** in Chrome or Edge. On iPhone, use Safari’s Share menu and Add to Home Screen. Use the installed icon for offline launches. If browser installation is unavailable, use **Download app** and open the saved HTML file in the same browser and location each day.

The offline planner starts empty and stores data in the browser profile on this device. Anyone with access to that profile can open it. It does not sync automatically. Transfer tasks with Download backup and Import backup. Import replaces the selected planner. Keep backups before clearing browser storage or uninstalling. Shared boards and sign-in require connectivity.
