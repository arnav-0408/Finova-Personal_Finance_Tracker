# Finova — Personal Finance Tracker

A modern, multi-page personal finance dashboard built with React + Vite.

## Features
- 📊 Dashboard with cash flow charts
- 💳 Transaction management (add, edit, delete)
- 📈 Insights & spending analytics
- 🌗 Dark / Light mode
- 👑 Admin / Viewer role switching
- 📤 CSV export

## Getting Started

```bash
npm install
npm run dev
```

## Project Structure

```
src/
  components/   # Shared UI components
  context/      # Global state (AppContext)
  pages/        # Dashboard, Transactions, Insights, Settings
  utils/        # Helpers (formatting, data generation)
  main.jsx      # Entry point
  App.jsx       # Router + Layout
```

## Tech Stack
- React 18 + React Router v6
- Recharts
- Vite
