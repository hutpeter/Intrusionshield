# RHEA pressure simulator

The simulator generates one differential pressure reading per second. Each sample contains the simulated absolute pressure at both ports and their difference (high minus low), in pascals.

## Run locally

Requires Node.js 22 or newer. No dependencies need to be installed.

```sh
npm start
```

Open http://127.0.0.1:3000 for the dashboard. Use `PORT` to change the port or `HOST` to change the bind address.

`GET /api/readings` returns up to 60 timestamped samples in chronological order. The dashboard uses the same feed for the current pressure and the rolling chart. Sample history is held in memory and starts fresh on restart.
