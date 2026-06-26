# KRA Sales Invoicing Website

A prototype Next.js application for sales item registration, invoice creation, debit/credit notes, KRA e-TIMS submission, and customer email + print support.

## Features

- Register sales items and customers
- Create invoices and notes
- Send invoices by email
- Generate printable invoice PDFs
- Stubbed KRA e-TIMS submission route for integration

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Run development server:
   ```bash
   npm run dev
   ```
3. Open http://localhost:3000

## Configuration

Create a `.env.local` file in the project root with values for email and KRA integration:

```text
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_USER=user@example.com
SMTP_PASS=secret
FROM_EMAIL=invoice@example.com
KRA_ETIMS_URL=https://api.etims.kra.go.ke/v1/invoices
KRA_ETIMS_API_KEY=your-api-key
KRA_ETIMS_CLIENT_ID=your-client-id
```

## Notes

- Actual KRA e-TIMS posting requires KRA credentials and payload compliance.
- This prototype uses file-based JSON persistence and is suitable for demo or extension.

## Deployment

This repository includes Vercel deployment configuration in `vercel.json`.

To deploy the app:

```bash
npm install
npx vercel login
npx vercel --prod
```

If you already have a Vercel project and token, use:

```bash
npx vercel --prod --confirm
```

For environment variables, set them in the Vercel dashboard or via `vercel env add`.
