/**
 * @interchained/usdx
 *
 * Typed HTTP client SDK for the USDx wallet API.
 * Pairs with the `interchained-usdx` Python server library.
 */

export { USDxClient } from "./client.js";

export {
  AccountFrozen,
  HttpError,
  InsufficientBalance,
  USDxError,
} from "./errors.js";

export type {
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
