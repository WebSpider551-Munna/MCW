# MCW Financial & Labor Management Application

## Overview
MCW Management App is a web-based portal developed for handling labor tracking, worker advances, automated payroll calculations, adjustments, and vendor billing. It features a modern, mobile-responsive "Premium Dark Industrial" design and runs on Next.js.

## Tech Stack
- **Framework**: [Next.js 16 (App Router)](https://nextjs.org/)
- **Language**: TypeScript
- **Database ORM**: [Prisma](https://www.prisma.io/)
- **Database**: SQL Server
- **UI/Styling**: Vanilla CSS (CSS Variables, Flexbox/Grid, Responsive Media Queries)
- **Currency**: Fully localized to Indian Rupee (₹)

## Prerequisites
To run this project locally, you will need:
- Node.js (v18 or higher recommended)
- npm or yarn
- Access to an SQL Server instance
- Vercel CLI (optional, for deployment)

## Environment Setup
Create a `.env` file in the root directory and configure your Prisma database connection string:

```env
DATABASE_URL="sqlserver://<your-server-address>;database=MCW;user=<username>;password=<password>;encrypt=true"
```

*Note: For Vercel deployment, this environment variable must be added to your Vercel project settings.*

## Local Development
1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Generate Prisma Client**:
   Whenever the database schema changes, or after first clone, generate the Prisma client:
   ```bash
   npx prisma generate
   ```
   *(Windows Tip: If you get an `EPERM` error while the dev server is running, stop the dev server `Ctrl+C`, run `npx prisma generate`, and restart it).*

3. **Start the Development Server**:
   ```bash
   npm run dev
   ```
   Access the application at [http://localhost:3000](http://localhost:3000).

## Application Structure & Operations

### 1. Workers & Staff Directory
Found under `/workers`, this module allows HR tracking of all active and inactive workforce.
- **Features**: View daily wage rates, quick search, status filtering, and current monthly advances tracking.
- **Profile Redesign**: Each worker (`/workers/[id]`) has a separated Tab interface:
  - **Overview**: High-level financial snapshots and attendance summary.
  - **Advances**: Issue advances and view chronological ledgers.
  - **Adjustments**: Record positive/negative wage adjustments.
  - **KYC**: Bank account/UPI/Aadhaar details.

### 2. Labor Attendance
Found under `/attendance`. Used for punching in daily presence (`PRESENT`, `HALF_DAY`, `ABSENT`).

### 3. Payroll Manager
Automates total net pay. Located at `/payroll`.
- **Features**: Consolidates advances, attendance (converted to payable workdays), explicit adjustments, and previous balances to generate exact disbursement requirements. Includes a print-friendly Authorized Signatory block.

### 4. Worker Payments
Located at `/worker-payments`
- **Features**: The core disbursement tool. Displays available "Net Pay" directly alongside input amounts. Reduces operational errors by explicitly matching balances against the `WorkerPayment` database relation.

### 5. Print Layouts
Specific components (like payslips and payroll reports) are configured with specialized `@media print` CSS utility classes (`.print-only`, `.print-flex`, `.no-print`) to ensure physical document exports look strictly professional, removing sidebars and non-document UI buttons.

## Deployment to Vercel
This application is optimized for Vercel deployment.

### 1. Database Setup
Since this app uses SQL Server, you must have a cloud-accessible instance (e.g., Azure SQL).
- **Security**: In your Database Firewall settings, ensure "Allow Azure services and resources to access this server" is enabled.

### 2. Vercel Dashboard Configuration
1. Connect your repository to Vercel.
2. **Crucial Setup**: Go to **Project Settings > Environment Variables**.
3. Add `DATABASE_URL` as an Environment Variable.
   - Example: `sqlserver://<your-server>.database.windows.net:1433;database=MCW;user=<user>;password=<pass>;encrypt=true;trustServerCertificate=false;`
4. Use a `SESSION_SECRET` variable as well (a long random string) for login security.

### 3. Automatic Build Features
- The `postinstall` script in `package.json` ensures the Prisma client is built automatically on Vercel's servers.
- The build command (`npm run build`) is handled automatically.

> [!WARNING]
> **Security Reminder**: The `vercel.json` file has been cleaned of any sensitive credentials. NEVER add your database password to `vercel.json` or push a `.env` file to your repository. Use the Vercel Dashboard for all secret management.

---
**Version History:**
- *Next.js Middleware migrated to `proxy.ts` syntax for V16 compliance.*
- *UI Architecture completely localized using Rupee symbol.*
- *Worker Dashboard converted to Server Component Tabs.*
