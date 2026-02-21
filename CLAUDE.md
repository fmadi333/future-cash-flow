# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

- `npm run dev` - Start development server on port 8080
- `npm run build` - Production build
- `npm run build:dev` - Development build  
- `npm run lint` - Run ESLint for code quality checks
- `npm run preview` - Preview production build locally

## Project Architecture

This is a React-based personal finance application for cash forecasting and transaction management, built with Vite, TypeScript, and Supabase.

### Core Structure

**Authentication & Routing**: App-level auth state management with Supabase Auth, protected routes via React Router. Session state drives UI flow between `/auth` and main app.

**State Management**: 
- React Query for server state (transactions, jars, credit cards)
- Custom hooks pattern for business logic (`useTransactions`, `useJars`, etc.)
- Supabase real-time subscriptions for live data updates

**Database Schema**: 
- `transactions` - Financial transactions with amount, date, description, recurrence
- `jars` - Budget/savings containers with balance tracking  
- `credit_cards` - Credit card entities for transaction categorization
- All tables have user_id foreign keys for multi-tenant isolation

**Component Hierarchy**:
- Pages: `Index` (main app), `Auth` (login/signup)
- Business components: `TransactionForm`, `TransactionList`, `JarsList`, etc.
- UI components: shadcn/ui library in `/components/ui/`

**Custom Hook Architecture**:
- Mutation hooks: `useAddTransaction`, `useDeleteTransaction`, etc.
- Data fetching: `useTransactionFetch`, `useJarFetch` with React Query
- Business logic: `useTransactions`, `useJars` aggregate multiple data operations

### Key Technical Details

**Path Alias**: Use `@/` for imports (resolves to `src/`)

**Styling**: Tailwind CSS with shadcn/ui components. Component variants use class-variance-authority.

**Forms**: React Hook Form with Zod validation, integrated with shadcn form components.

**Date Handling**: date-fns library for date operations and formatting.

**Real-time Features**: Supabase subscriptions for live transaction/jar updates across sessions.

**TypeScript Configuration**: Relaxed settings with `noImplicitAny: false`, `strictNullChecks: false` for rapid development.

## Project Context

Built with Lovable platform integration. This is a personal finance tool focusing on transaction tracking, budget "jars" (envelope budgeting), and cash flow forecasting with recurring transactions.