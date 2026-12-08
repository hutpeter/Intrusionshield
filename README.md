# RHEA pressure simulator

The simulator generates one differential pressure reading per second. Each sample contains the simulated absolute pressure at both ports and their difference (high minus low), in pascals.

## Run locally

Requires Node.js 22 or newer. No dependencies need to be installed.

```sh
npm start
```

Open http://127.0.0.1:3000 for the dashboard. Use `PORT` to change the port or `HOST` to change the bind address.

`GET /api/readings` returns up to 60 timestamped samples in chronological order. The dashboard uses the same feed for the current pressure and the rolling chart. Sample history is held in memory and starts fresh on restart.

## Pressure charts and alerts

The simulator maps the high port to the hospital room and the low port to the hallway. Both absolute pressure charts use the same scale. The differential chart shows room minus hallway pressure, with a red line at 30 Pa for the demo.

The planned RHEA admin portal will let admins set the alert threshold, choose email or SMS delivery, and enter an email address or phone number in the corresponding field.

## Windows 11 preview

Open the latest successful [RHEA Windows preview workflow](https://github.com/hutpeter/Intrusionshield/actions/workflows/windows-preview.yml) while signed in to GitHub. Download and extract the `RHEA-Windows-x64` artifact, then double-click `RHEA.exe`. It starts the simulator and opens the dashboard in your default browser. Keep the console window open while using the dashboard. Close the console to stop RHEA.

The preview is an unsigned x64 executable with Node.js and the dashboard bundled. To build it on Windows x64 with Node.js 26, run `node --build-sea sea-windows.json` from the repository root.
