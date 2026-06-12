# express-wallet-app — blank-canvas skeleton

A minimal Express server that uses `@interchained/usdx` (`USDxClient`) to proxy
wallet requests to a running **usdx-py FastAPI backend**.

Use this as the starting point for your own Node.js wallet API layer.

```
Browser / Mobile
      │
      ▼
Express (this app, :3001)
      │  USDxClient (HTTP)
      ▼
FastAPI wallet server (usdx-py, :8000)
      │
      ▼
Redis
```

## Quick start

```bash
# 1. Start the usdx-py FastAPI server (see usdx-py/examples/fastapi_wallet_app)
# 2. Then:
npm install
npm run dev
```

## Endpoints

| Method | Path | Proxies to |
|--------|------|-----------|
| `POST` | `/wallet/credit` | `POST /credit` |
| `POST` | `/wallet/debit` | `POST /debit` |
| `POST` | `/wallet/transfer` | `POST /transfer` |
| `GET` | `/wallet/balance/:userId` | `GET /balance/:userId` |
| `GET` | `/wallet/info/:userId` | `GET /info/:userId` |
| `GET` | `/wallet/history/:userId` | `GET /history/:userId` |

## Configuration

```bash
USDX_API_URL=http://localhost:8000   # usdx-py FastAPI server URL
PORT=3001
```
