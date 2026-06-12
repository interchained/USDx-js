/**
 * express-wallet-app/src/server.ts
 * =================================
 * Blank-canvas Express skeleton.
 *
 * What it does
 * ------------
 *  - Creates a USDxClient pointed at the usdx-py FastAPI backend.
 *  - Exposes /wallet/* routes that proxy each wallet operation.
 *  - Maps USDxError status codes back to HTTP responses.
 *
 * Extend it
 * ---------
 *  - Add authentication middleware (JWT, session, API key).
 *  - Add input validation (zod, joi, express-validator).
 *  - Replace console.log with a structured logger (pino, winston).
 *  - Mount additional routers for deposits, withdrawals, etc.
 */

import express, {
  Application,
  Request,
  Response,
  NextFunction,
} from "express";

import { USDxClient, USDxError } from "@interchained/usdx";

// ── config ───────────────────────────────────────────────────────────────────

const USDX_API_URL = process.env.USDX_API_URL ?? "http://localhost:8000";
const PORT         = Number(process.env.PORT ?? 3001);

// ── wallet client ─────────────────────────────────────────────────────────────

const wallet = new USDxClient({
  baseUrl:   USDX_API_URL,
  timeoutMs: 10_000,
});

// ── app ───────────────────────────────────────────────────────────────────────

const app: Application = express();
app.use(express.json());

// ── helpers ───────────────────────────────────────────────────────────────────

/**
 * Wrap an async route handler so unhandled errors flow into Express's
 * error middleware instead of crashing the process.
 */
function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<void>
) {
  return (req: Request, res: Response, next: NextFunction): void => {
    fn(req, res, next).catch(next);
  };
}

// ── routes ────────────────────────────────────────────────────────────────────

app.post(
  "/wallet/credit",
  asyncHandler(async (req, res) => {
    const tx = await wallet.credit({
      userId:      req.body.user_id,
      amount:      req.body.amount,
      description: req.body.description,
      txType:      req.body.tx_type,
      multiplier:  req.body.multiplier,
      metadata:    req.body.metadata,
    });
    res.status(201).json(tx);
  })
);

app.post(
  "/wallet/debit",
  asyncHandler(async (req, res) => {
    const tx = await wallet.debit({
      userId:      req.body.user_id,
      amount:      req.body.amount,
      description: req.body.description,
      txType:      req.body.tx_type,
      metadata:    req.body.metadata,
    });
    res.status(201).json(tx);
  })
);

app.post(
  "/wallet/transfer",
  asyncHandler(async (req, res) => {
    const result = await wallet.transfer({
      fromUser:    req.body.from_user,
      toUser:      req.body.to_user,
      amount:      req.body.amount,
      description: req.body.description,
      metadata:    req.body.metadata,
    });
    res.status(201).json(result);
  })
);

app.get(
  "/wallet/balance/:userId",
  asyncHandler(async (req, res) => {
    const data = await wallet.getBalance(req.params.userId);
    res.json(data);
  })
);

app.get(
  "/wallet/info/:userId",
  asyncHandler(async (req, res) => {
    const info = await wallet.getInfo(req.params.userId);
    res.json(info);
  })
);

app.get(
  "/wallet/history/:userId",
  asyncHandler(async (req, res) => {
    const limit  = Number(req.query.limit  ?? 50);
    const offset = Number(req.query.offset ?? 0);
    const txs = await wallet.getHistory(req.params.userId, { limit, offset });
    res.json(txs);
  })
);

// ── healthcheck ───────────────────────────────────────────────────────────────

app.get("/health", (_req, res) => {
  res.json({ status: "ok", upstream: USDX_API_URL });
});

// ── error middleware ──────────────────────────────────────────────────────────

app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof USDxError) {
    res.status(err.statusCode).json({ error: err.message });
    return;
  }
  console.error(err);
  res.status(500).json({ error: "internal server error" });
});

// ── start ─────────────────────────────────────────────────────────────────────

app.listen(PORT, () => {
  console.log(`USDx Express skeleton running on http://localhost:${PORT}`);
  console.log(`Upstream USDx API → ${USDX_API_URL}`);
});

export default app;
