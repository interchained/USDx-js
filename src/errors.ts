/**
 * Typed error hierarchy for the USDx SDK.
 *
 * All errors thrown by USDxClient are subclasses of USDxError so you can
 * catch the entire family with a single `catch (e) { if (e instanceof USDxError) … }`.
 */

export class USDxError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "USDxError";
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

/** The account doesn't have enough balance for the requested debit / transfer. */
export class InsufficientBalance extends USDxError {
  constructor(message = "Insufficient USDx balance.") {
    super(message);
    this.name = "InsufficientBalance";
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

/** The account is frozen — all outgoing operations are blocked. */
export class AccountFrozen extends USDxError {
  constructor(message = "Account is frozen.") {
    super(message);
    this.name = "AccountFrozen";
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

/** The USDx server returned an unexpected HTTP error. */
export class HttpError extends USDxError {
  readonly statusCode: number;

  constructor(statusCode: number, message: string) {
    super(`HTTP ${statusCode}: ${message}`);
    this.name = "HttpError";
    this.statusCode = statusCode;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}
