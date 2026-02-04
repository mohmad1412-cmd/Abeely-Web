# أبيلي - Abeely Web Application

## Overview

أبيلي هي منصة للطلبات تربط العملاء بمزودي الخدمات والمنتجات. المنصة تتكامل مع بوتات تيليجرام الموجودة حيث يتم إنشاء الطلبات وتقديم العروض.

**الشعار**: "أبيلي ما يعرض منتجاتك، أبيلي يستقبل طلباتك فقط"

## Tech Stack

- **Framework**: Next.js 14 with App Router
- **Language**: TypeScript
- **Database**: Supabase (PostgreSQL + Auth + Realtime)
- **Styling**: Tailwind CSS with RTL support
- **Auth**: Supabase Auth with Phone OTP
- **UI Libraries**: Framer Motion, Lucide Icons, Recharts

## Project Structure

```
src/
├── app/
│   ├── api/                 # API Routes
│   │   ├── requests/        # Request endpoints
│   │   ├── offers/          # Offer endpoints
│   │   ├── provider/        # Provider endpoints
│   │   └── track/           # Public tracking endpoint
│   ├── customer/            # Customer dashboard pages
│   │   ├── requests/        # Request management
│   │   ├── offers/          # Received offers
│   │   └── settings/        # Customer settings
│   ├── provider/            # Provider dashboard pages
│   │   ├── offers/          # Provider's offers
│   │   ├── interests/       # Category/city preferences
│   │   ├── stats/           # Analytics
│   │   └── settings/        # Provider settings
│   ├── track/[id]/          # Public request tracking
│   ├── login/               # Phone OTP authentication
│   ├── notifications/       # Notification center
│   └── page.tsx             # Landing page
├── components/
│   ├── layout/              # Layout components (Header, Sidebar, DashboardLayout)
│   ├── ui/                  # Reusable UI components (Button, Card, Input, Badge)
│   └── Providers.tsx        # Auth & Theme context providers
├── lib/
│   ├── supabase.ts          # Supabase client setup
│   └── utils.ts             # Utility functions
├── types/
│   └── database.ts          # Database type definitions
└── hooks/                   # Custom React hooks
```

## Database Schema

The application uses an existing Supabase database with these tables:
- `requests` - Customer requests
- `offers` - Provider offers
- `providers` - Provider business info
- `provider_preferences` - Provider interests
- `profiles` - User profiles
- `categories` - 568 categories
- `notifications` - User notifications

## Environment Variables

Required:
- `NEXT_PUBLIC_SUPABASE_URL` - Supabase project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` - Supabase anonymous key
- `SUPABASE_SERVICE_ROLE_KEY` - Supabase service role key (for server-side)

## Running the Application

```bash
npm run dev -- -p 5000 -H 0.0.0.0
```

## User Roles

1. **Customer (عميل)**: Views requests, receives offers, tracks orders
2. **Provider (مزود خدمة)**: Views offers, manages interests, views statistics

## Key Features

- 📱 Arabic-first RTL interface
- 🌙 Premium dark mode with light mode option
- 🔐 Phone OTP authentication via Supabase
- 📊 Real-time updates via Supabase Realtime
- 📈 Provider statistics with charts
- 🔔 Real-time notifications
- 🔗 Public shareable tracking links

## Recent Changes

- Initial project setup with Next.js 14, TypeScript, Tailwind CSS
- Implemented authentication with Phone OTP
- Built customer dashboard (requests, offers, settings)
- Built provider dashboard (offers, interests, stats, settings)
- Created public tracking page with real-time updates
- Added API routes for all operations
- Implemented notification center

## User Preferences

- Primary language: Arabic
- RTL layout
- Dark mode by default
- Currency: SAR (ر.س)
