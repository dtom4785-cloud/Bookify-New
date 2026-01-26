# Bookify - Modern Bookkeeping Application

A beautiful, modern bookkeeping application built with Next.js 16, Supabase, and TailwindCSS.

## Features

- 📊 **Dashboard**: Interactive widgets with drag-and-drop customization
- 📈 **Charts**: Monthly profit, revenue trends, cashflow analysis, and tax liability
- 📅 **Finance Calendar**: Track upcoming expenses
- 💰 **Transaction Management**: Import from Google Sheets
- 🎨 **Beautiful UI**: Glassmorphism design with smooth animations
- 🌙 **Dark Mode**: Full dark mode support

## Getting Started

### Prerequisites

- Node.js 18+ installed
- A Supabase account and project

### Installation

1. Clone the repository
2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
Create a `.env.local` file in the root directory with:
```
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

4. Run the development server:
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser

## Authentication Setup

**IMPORTANT**: Before using the application, you must create an account:

1. Navigate to `/login` (e.g., `http://localhost:3000/login`)
2. Enter your email and password
3. Click "Sign In" - if the account doesn't exist, it will be created automatically
4. You'll be redirected to the dashboard

### Why Authentication is Required

The application uses Supabase for data storage with Row Level Security (RLS). This means:
- Each user can only see their own data
- You must be authenticated to import or view transactions
- All data is securely isolated per user

## Importing Data from Google Sheets

1. Make sure you're logged in (see Authentication Setup above)
2. Click the "Import" button in the header
3. Connect your Google account
4. Select a spreadsheet to import
5. Your transactions will be imported automatically

### Google Sheets Format

Your spreadsheet should have the following columns:
- Column A: Date
- Column B: Description
- Column C: Amount
- Column D: Type (income/expense)
- Column E: Category

## Database Setup

Run the SQL commands in `supabase/schema.sql` in your Supabase SQL editor to set up the database tables and RLS policies.

For fixing RLS policies, run the commands in `supabase/fix_RLS.sql`.

## Tech Stack

- **Framework**: Next.js 16 with Turbopack
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth
- **Styling**: TailwindCSS 4
- **Charts**: Recharts
- **Animations**: Framer Motion
- **Drag & Drop**: dnd-kit

## Troubleshooting

### "Auth session missing!" Error

This means you're not logged in. Go to `/login` and create an account or sign in.

### "User not authenticated with Supabase" Error

Same as above - you need to authenticate first at `/login`.

### Port 3000 Already in Use

The dev server will automatically use port 3001 if 3000 is busy. Check the terminal output for the actual port.

## License

MIT
