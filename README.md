# Helio — real-time solar monitoring POC

A React and TypeScript dashboard that receives live solar telemetry using MQTT over WebSockets. The included Node.js publisher generates example readings, and Eclipse Mosquitto provides the local broker. This is a proof of concept, not a production deployment.

```mermaid
flowchart LR
    P[Simulated solar publisher] -->|MQTT TCP :1883| B[Mosquitto broker]
    B -->|MQTT over WebSocket :9001| F[React dashboard]
    F --> D[Live solar metrics]
```

## Prerequisites

- Node.js 22.18+ or newer and npm. The tests use Node's built-in TypeScript support.
- Docker Engine or Docker Desktop with the Docker Compose plugin (`docker compose`).
- Ports 1883 and 9001 available on the local machine.

All commands below are run from the project root.

## Installation and startup

```sh
npm install
docker compose -f mosquitto/docker-compose.yml up -d
npm run dev
```

Open the URL printed by Vite, normally <http://localhost:5173>. In a **second terminal**, start the publisher:

```sh
npm run publisher
```

The publisher reconnects automatically if the broker is temporarily unavailable. Stop it with Ctrl+C.

Stop and remove the broker container:

```sh
docker compose -f mosquitto/docker-compose.yml down
```

View broker logs or restart it:

```sh
docker compose -f mosquitto/docker-compose.yml logs -f mosquitto
docker compose -f mosquitto/docker-compose.yml up -d
```

To type-check and create a production build:

```sh
npm run build
npm run lint
npm test
```

## MQTT details

| Setting | Value |
| --- | --- |
| TCP broker | `mqtt://localhost:1883` |
| Browser WebSocket | `ws://localhost:9001` |
| Topic | `teqo/solar/live` |
| Publisher rate | One message per second |
| Reconnect interval | Three seconds |

Example payload:

```json
{
  "plantId": "PLANT_001",
  "generation": 12.45,
  "voltage": 425.5,
  "current": 25.4,
  "timestamp": "2026-12-30T12:00:00Z"
}
```

`generation` is in MW, `voltage` in V and `current` in A. The simulated generation represents a plant-wide aggregate while voltage and current are illustrative channel readings; they are not intended to satisfy a single-circuit power calculation. The timestamp is an ISO 8601 string and is displayed in the browser's local time. Each message must contain a nonempty plant ID, nonnegative finite numbers and a valid timestamp. Invalid messages are reported and the last valid reading remains visible. The broker does not persist messages, and the publisher does not retain them.

## Testing the POC

1. Run `npm install`, start Mosquitto with `docker compose -f mosquitto/docker-compose.yml up -d`, and run `npm run dev`.
2. Open the Vite URL. The status should become **Connected** and the dashboard should wait for its first reading.
3. In another terminal run `npm run publisher`. Verify the plant ID, numbers and timestamp appear and update every second.
4. Open the dashboard in another browser tab and verify that both tabs receive updates independently.
5. Run `docker compose -f mosquitto/docker-compose.yml stop`. Verify the status changes away from connected and the last received values remain visible.
6. Run `docker compose -f mosquitto/docker-compose.yml up -d`. Within a few seconds the publisher and both dashboard tabs should reconnect and the readings should resume updating.
7. Optionally publish a malformed message to verify the warning and retained last valid reading:

   ```sh
   docker compose -f mosquitto/docker-compose.yml exec mosquitto mosquitto_pub -h localhost -t teqo/solar/live -m '{"plantId":"bad"}'
   ```

   Stop the dummy publisher first if you need more time to see the warning. A subsequent valid message clears it.

## Troubleshooting

- **Cannot connect:** Check `docker compose -f mosquitto/docker-compose.yml ps` and broker logs. Ensure ports 1883 and 9001 are free and the container is running.
- **Connected but no readings:** Start `npm run publisher`, check its output, and verify that it and the dashboard use `teqo/solar/live`.
- **Invalid telemetry warning:** Check JSON field names, types and timestamp. The dashboard deliberately ignores malformed payloads.
- **Remote device cannot connect:** The sample deliberately binds broker ports to `127.0.0.1`, and the dashboard connects to its browser's `localhost`. It is designed for local use only.
- **HTTPS page cannot connect:** Browsers block insecure `ws://` connections from HTTPS pages. A secure deployment needs `wss://` and appropriate certificates.

## Production security

Anonymous access is enabled **only for local development**. Before any production deployment, configure broker authentication and per-topic publish/subscribe authorization (ACLs), use TLS for MQTT and WSS, manage credentials securely, and restrict network access. Remove or replace the loopback bindings only when the broker has been secured. Add monitoring, rate limits, validation and a deployment-specific reconnect/error strategy; do not expose this POC broker to the internet. Real telemetry should use verified device timestamps and calibrated measurements.

## Connectivety Hierracy
publisher.js --(MQTT/TCP :1883, PUBLISH)--> Mosquitto --(MQTT/WebSocket :9001, same topic)--> mqtt.ts (shared socket) --(in-memory callback)--> useMqtt.ts --(setState)--> App.tsx re-renders MetricCard/ConnectionStatus
