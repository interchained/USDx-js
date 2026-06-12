/**
 * USDxClient — typed HTTP SDK for the USDx wallet API.
 *
 * Works in Node.js 18+, browsers, Deno, and Bun (any runtime with
 * native `fetch`).  Pass a custom `fetch` in options to support older
 * environments or for test mocking.
 *
 * Usage:
 *   import { USDxClient } from "@interchained/usdx";
 *   const client = new USDxClient("https://api.yourapp.com");
 *   const balance = await client.getBalance("alice");
 */

import {
  AccountFrozen,
  HttpError,
  InsufficientBalance,
  USDxError,
} from "./errors.js";
import type {
  BalanceInfo,
  ClaimResult,
  CreditOptions,
  DebitOptions,
  DepositInvoice,
  OtcStats,
  PaymentStatus,
  Transaction,
  TransferOptions,
  TransferResult,
  USDxClientOptions,
} from "./types.js";

export class USDxClient {
  private readonly baseUrl: string;
  private readonly defaultHeaders: Record<string, string>;
  private readonly _fetch: typeof globalThis.fetch;

  constructor(baseUrl: string, options: USDxClientOptions = {}) {
    this.baseUrl = baseUrl.replace(/\/+$/, "");
    this._fetch = options.fetch ?? globalThis.fetch.bind(globalThis);
    this.defaultHeaders = {
      "Content-Type": "application/json",
      Accept: "application/json",
      ...(options.apiKey ? { "X-Api-Key": options.apiKey } : {}),
      ...options.headers,
    };
  }

  // ---------------------------------------------------------------------------
  // Balance operations
  // ---------------------------------------------------------------------------

  /** Return the current USDx balance for a user (0 if account is new). */
  async getBalance(userId: string): Promise<number> {
    const data = await this._get<{ balance: number }>(
      `/balance/${encodeURIComponent(userId)}`
    );
    return data.balance;
  }

  /** Return full account state for a user. */
  async getInfo(userId: string): Promise<BalanceInfo> {
    return this._get<BalanceInfo>(
      `/balance/${encodeURIComponent(userId)}/info`
    );
  }

  /** Return the most recent transactions for a user, newest first. */
  async getHistory(userId: string, limit = 50): Promise<Transaction[]> {
    return this._get<Transaction[]>(
      `/balance/${encodeURIComponent(userId)}/history?limit=${limit}`
    );
  }

  /**
   * Credit (add) USDx to a user's account.
   *
   * @param multiplier - Pass `1.5` for premium users; server default is `1.0`.
   */
  async credit(
    userId: string,
    amount: number,
    options: CreditOptions = {}
  ): Promise<Transaction> {
    return this._post<Transaction>("/wallet/credit", {
      user_id: userId,
      amount,
      ...options,
    });
  }

  /**
   * Debit (subtract) USDx from a user's account.
   *
   * @throws {InsufficientBalance} if the balance is too low.
   * @throws {AccountFrozen} if the account has been frozen.
   */
  async debit(
    userId: string,
    amount: number,
    options: DebitOptions = {}
  ): Promise<Transaction> {
    return this._post<Transaction>("/wallet/debit", {
      user_id: userId,
      amount,
      ...options,
    });
  }

  /**
   * Atomically transfer USDx from one user to another.
   *
   * @throws {InsufficientBalance} if `fromId` doesn't have enough balance.
   * @throws {AccountFrozen} if `fromId`'s account is frozen.
   */
  async transfer(
    fromId: string,
    toId: string,
    amount: number,
    options: TransferOptions = {}
  ): Promise<TransferResult> {
    return this._post<TransferResult>("/wallet/transfer", {
      from_id: fromId,
      to_id: toId,
      amount,
      ...options,
    });
  }

  /** Freeze an account — blocks all future debits and transfers out. */
  async freeze(userId: string): Promise<void> {
    await this._post("/wallet/freeze", { user_id: userId });
  }

  /** Lift a freeze on an account. */
  async unfreeze(userId: string): Promise<void> {
    await this._post("/wallet/unfreeze", { user_id: userId });
  }

  // ---------------------------------------------------------------------------
  // NowPayments deposits
  // ---------------------------------------------------------------------------

  /**
   * Create a NowPayments hosted invoice for a crypto deposit.
   *
   * @param currency - NowPayments currency code, e.g. `"usdttrc20"`, `"btc"`, `"eth"`.
   */
  async createDeposit(
    userId: string,
    amount: number,
    currency = "usdttrc20"
  ): Promise<DepositInvoice> {
    return this._post<DepositInvoice>("/deposit/create", {
      user_id: userId,
      amount,
      currency,
    });
  }

  /** Check the current status of a NowPayments payment. */
  async checkPayment(paymentId: string): Promise<PaymentStatus> {
    return this._get<PaymentStatus>(
      `/payment/${encodeURIComponent(paymentId)}`
    );
  }

  /**
   * Claim a completed payment — idempotent, safe to call multiple times.
   * Returns `already_processed: true` if the payment was claimed before.
   */
  async claimPayment(paymentId: string): Promise<ClaimResult> {
    return this._post<ClaimResult>(
      `/payment/${encodeURIComponent(paymentId)}/claim`
    );
  }

  // ---------------------------------------------------------------------------
  // OTC rate engine
  // ---------------------------------------------------------------------------

  /** Return the current ITC-per-USDx exchange rate. */
  async getOtcRate(): Promise<number> {
    const data = await this._get<{ rate: number }>("/otc/rate");
    return data.rate;
  }

  /** Return full OTC pool statistics. */
  async getOtcStats(): Promise<OtcStats> {
    return this._get<OtcStats>("/otc/stats");
  }

  // ---------------------------------------------------------------------------
  // Internal helpers
  // ---------------------------------------------------------------------------

  private async _get<T>(path: string): Promise<T> {
    return this._request<T>("GET", path);
  }

  private async _post<T>(path: string, body?: unknown): Promise<T> {
    return this._request<T>("POST", path, body);
  }

  private async _request<T>(
    method: string,
    path: string,
    body?: unknown
  ): Promise<T> {
    const url = `${this.baseUrl}${path}`;
    const init: RequestInit = {
      method,
      headers: this.defaultHeaders,
    };
    if (body !== undefined) {
      init.body = JSON.stringify(body);
    }

    let res: Response;
    try {
      res = await this._fetch(url, init);
    } catch (err) {
      throw new USDxError(
        `Network error reaching USDx server: ${(err as Error).message}`
      );
    }

    if (!res.ok) {
      const text = await res.text().catch(() => "");
      let message = text;
      try {
        const parsed = JSON.parse(text) as Record<string, unknown>;
        message =
          String(parsed.detail ?? parsed.message ?? parsed.error ?? text);
      } catch {
        // use raw text
      }

      const lower = message.toLowerCase();
      if (lower.includes("insufficient") || lower.includes("balance")) {
        throw new InsufficientBalance(message);
      }
      if (lower.includes("frozen")) {
        throw new AccountFrozen(message);
      }
      throw new HttpError(res.status, message);
    }

    return res.json() as Promise<T>;
  }
}
