/**
 * Core data models — mirrors the Python usdx-py package.
 */

export interface Transaction {
  id: string;
  user_id: string;
  /** e.g. "credit", "debit", "transfer_in", "transfer_out", "deposit", "withdrawal" */
  type: string;
  amount: number;
  balance_after: number;
  description: string;
  created_at: string;
  reference_id?: string | null;
  metadata?: Record<string, unknown>;
}

export interface BalanceInfo {
  user_id: string;
  balance: number;
  total_credited: number;
  total_debited: number;
  is_frozen: boolean;
  created_at?: string | null;
  last_updated?: string | null;
}

export interface TransferResult {
  debit_tx: Transaction;
  credit_tx: Transaction;
}

// ---------------------------------------------------------------------------
// Deposits
// ---------------------------------------------------------------------------

export interface DepositInvoice {
  success: boolean;
  invoice_id: string;
  token_id?: string | null;
  payment_url?: string | null;
  pay_address?: string | null;
  pay_amount?: number | null;
  pay_currency: string;
  order_id: string;
  created_at?: string | null;
}

export interface PaymentStatus {
  success: boolean;
  status: string;
  pay_amount?: number | null;
  actually_paid?: number | null;
  price_amount?: number | null;
  price_currency?: string | null;
  pay_currency?: string | null;
  order_id?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
}

export interface ClaimResult {
  success: boolean;
  username?: string;
  amount?: number;
  currency?: string;
  payment_id?: string;
  error?: string;
  already_processed?: boolean;
}

// ---------------------------------------------------------------------------
// OTC
// ---------------------------------------------------------------------------

export interface OtcStats {
  itc_reserve: number;
  usdx_supply: number;
  adjustment_factor: number;
  current_rate: number;
  paused: boolean;
  timestamp: string;
}

// ---------------------------------------------------------------------------
// Request option types
// ---------------------------------------------------------------------------

export interface CreditOptions {
  description?: string;
  tx_type?: string;
  reference_id?: string;
  metadata?: Record<string, unknown>;
  /** Premium multiplier, e.g. 1.5 for premium users. Server-side default: 1.0 */
  multiplier?: number;
}

export interface DebitOptions {
  description?: string;
  tx_type?: string;
  reference_id?: string;
  metadata?: Record<string, unknown>;
}

export interface TransferOptions {
  description?: string;
  reference_id?: string;
  metadata?: Record<string, unknown>;
}

// ---------------------------------------------------------------------------
// Client config
// ---------------------------------------------------------------------------

export interface USDxClientOptions {
  /** API key sent as `X-Api-Key` header. */
  apiKey?: string;
  /** Any additional headers to include in every request. */
  headers?: Record<string, string>;
  /**
   * Custom fetch implementation.  Defaults to the global `fetch`.
   * Useful for test mocking or environments without native fetch.
   */
  fetch?: typeof globalThis.fetch;
}
