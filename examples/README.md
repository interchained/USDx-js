# @interchained/usdx examples

| Example | What it shows |
|---------|---------------|
| `quickstart.ts` | Standalone Node.js script — credit, debit, transfer, history |
| `express-wallet-app/` | Minimal Express server that acts as the USDx REST backend |

## Run the quickstart

```bash
# requires a running usdx-py FastAPI server (see usdx-py examples)
cd examples
npm install
npx ts-node quickstart.ts
```

## Run the Express skeleton

```bash
cd examples/express-wallet-app
npm install
npm run dev
# open http://localhost:3001
```
