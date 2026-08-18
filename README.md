# FinWise — Financial Intelligence Platform

FinWise is a full-stack personal finance application with a deterministic calculation engine and Anthropic Claude tool-calling AI assistant.

---

## 🚀 Quick Start

### 1. Backend Setup
```bash
cd backend
npm install
npm run prisma:generate
npm run prisma:push
npm run prisma:seed
npm run dev
```
Backend API will be running on `http://localhost:5000/api/v1`.

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
Frontend Web UI will be running on `http://localhost:5173`.

---

## 👤 Pre-Seeded Demo Account
- **Email**: `demo@finwise.com`
- **Password**: `password123`
- Preloaded with:
  - Monthly In-Hand Income: ₹1,50,000 | Monthly Expenses: ₹55,000 (Surplus: ₹95,000/mo)
  - Emergency Fund: ₹3,50,000 (6.36 months coverage) | Credit Score: 785
  - Portfolio Assets: Mutual Funds (₹4.5L), SBI FD (₹3L), PPF (₹2.8L), SGB Gold (₹1.2L), Savings (₹1.5L)
  - Active Liabilities: Car Loan (₹3.2L outstanding @ 8.9%, ₹12,400/mo EMI)
  - Active Insurance: HDFC ERGO Optima Secure (₹15L coverage), Max Life Smart Secure Plus (₹1 Crore term life)
  - Active Goals: Electric SUV (Tata Curvv EV - ₹12L target, ₹2.5L saved), Executive MBA at ISB (₹8L target, ₹1.8L saved), European Vacation (₹3L target)
  - Curated Catalog: 8 Bank Loan products & 5 Insurance products with live verified rates, pros/cons, and source URLs.

---

## 🧪 Automated Testing
```bash
cd backend
npm run test
```
Runs unit tests for the deterministic EMI, SIP future value, scenario comparison, financial health score, and API integration test suites.