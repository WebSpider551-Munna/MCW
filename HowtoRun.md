# How to Run the MCW Management Application

This guide contains the step-by-step instructions to set up and run the **Mothilal Fabrication and Erection Works** management application on your local machine.

## 📋 Prerequisites
1.  **Node.js:** Ensure Node.js (v18.x or higher) is installed.
2.  **Microsoft SQL Server:** This application uses **MSSQL** for data storage.
    -   Ensure you have a local instance (e.g., `SQL2022`).
    -   Ensure the database `MothilalDB` exists (Prisma will attempt to create it if it doesn't).
    -   Ensure **integratedSecurity** (Windows Authentication) is enabled.

---

## 🚀 Setup Steps

### 1. Install Dependencies
Open your terminal in the project directory and run:
```powershell
npm install
```

### 2. Configure Environment Variables
Create a file named `.env` in the root directory (where `package.json` is located) and add the following line:
```env
DATABASE_URL="sqlserver://localhost\SQL2022;database=MothilalDB;integratedSecurity=true;encrypt=true;trustServerCertificate=true"
```
*Note: Adjust `localhost\SQL2022` if your SQL Server instance name is different.*

### 3. Initialize the Database
Generate the database client and push the schema to your SQL Server:
```powershell
npx prisma generate
npx prisma db push
```

### 4. Start the Application
Run the development server:
```powershell
npm run dev
```
The application will be accessible at: [http://localhost:3000](http://localhost:3000)

---

## ⚠️ Important Notes for Windows Users

> [!WARNING]
> **Database File Locks:** If you need to run `npx prisma generate` again while the application is already running, you **must shut down the dev server first**. 
>
> Windows frequently locks the database client files while the site is active, which can cause the generation to fail.
>
> 1. Stop the terminal (Ctrl+C).
> 2. Run `taskkill /IM node.exe /F` to ensure all processes are cleared.
> 3. Run the prisma command.

## 🛠️ Main Scripts
- `npm run dev`: Starts the application in development mode.
- `next build`: Creates a production-ready bundle.
- `npx prisma studio`: A GUI to view and edit your database data directly.
