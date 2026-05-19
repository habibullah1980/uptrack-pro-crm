# UpTrack Pro — Sales Intelligence Suite

A premium, production-ready SaaS CRM and Sales Management System built for Upwork agencies and creative service businesses.

## 🚀 Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS v4 |
| UI Components | Custom glassmorphism design system |
| Charts | SVG-based (Recharts-ready) |
| Backend | Supabase (PostgreSQL + Auth) |
| Forms | React Hook Form |
| State | React useState / Zustand-ready |
| Fonts | Geist + JetBrains Mono |

---

## 📁 Project Structure

```
src/
├── app/
│   ├── (dashboard)/          # Protected layout group
│   │   ├── layout.tsx        # Sidebar + Topbar wrapper
│   │   ├── dashboard/        # Main dashboard page
│   │   ├── sales/            # Sales list + add sale form
│   │   ├── analytics/        # Revenue analytics + charts
│   │   ├── team/             # Team management (CRUD + permissions)
│   │   ├── targets/          # Target tracking + progress rings
│   │   ├── reports/          # Export PDF/Excel + history
│   │   ├── notifications/    # Alert system
│   │   └── settings/         # Profile + security + preferences
│   ├── login/                # Auth: Sign in
│   ├── register/             # Auth: Create account
│   ├── forgot-password/      # Auth: Password reset
│   ├── globals.css           # Design system + animations
│   └── layout.tsx            # Root layout with fonts
├── components/
│   ├── Sidebar.tsx           # Active-aware navigation
│   ├── Topbar.tsx            # Search + user header
│   └── Placeholder.tsx       # Generic page placeholder
├── lib/
│   ├── supabase/
│   │   ├── client.ts         # Browser Supabase client
│   │   └── server.ts         # Server Supabase client
│   ├── utils.ts              # cn() class merging utility
│   └── schema.sql            # Full PostgreSQL schema
├── services/
│   ├── salesService.ts       # Sale CRUD + deduction logic
│   ├── userService.ts        # User management
│   └── targetService.ts      # Target tracking + progress
├── types/
│   └── index.ts              # All TypeScript types
└── proxy.ts                  # Route auth guard
```

---

## 🎨 Design System

**Colors:**
- Primary: `#e1fdff` (Cyan light)
- Surface Tint: `#00dbe7` (Cyan glow)
- Secondary: `#d1bcff` (Purple)
- Background: `#0c1324` (Deep navy)

**Utility Classes:**
- `.glass-card` — glassmorphism panel
- `.glow-button` — neon glow CTA
- `.abstract-bg` — animated gradient background
- `.page-enter` — fade-in animation
- `.gradient-text` — cyan gradient text

---

## 💼 Roles & Permissions

| Feature | Super Admin | Admin | Sales Member |
|---|---|---|---|
| Add/Edit/Delete Members | ✅ | ❌ | ❌ |
| Assign Roles & Permissions | ✅ | ❌ | ❌ |
| Set Targets | ✅ | ❌ | ❌ |
| View All Team Data | ✅ | ✅ | ❌ |
| View Analytics | ✅ | ✅ | ❌ |
| Export Reports | ✅ | ✅ | ✅ (own) |
| Add Sales | ✅ | ✅ | ✅ |
| View Personal Dashboard | ✅ | ✅ | ✅ |

---

## 💰 Business Logic — Auto Deductions

| Sales Type | Deduction |
|---|---|
| 3D Animation | 15% |
| 2D Animation | 15% |
| Video Editing | 15% |
| Web Design | 10% |
| Web Development | 10% |
| SEO | 10% |
| Graphic Design | 10% |
| Others | 0% |

---

## 🗄️ Database Schema

Tables: `users`, `sales`, `targets`, `permissions`, `reports`

See full schema: `src/lib/schema.sql`

---

## ⚙️ Setup

### 1. Clone & Install
```bash
npm install
```

### 2. Configure Supabase
```bash
cp .env.local.example .env.local
```

Edit `.env.local`:
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

### 3. Run the Database Schema
- Open your Supabase project → SQL Editor
- Paste and run the contents of `src/lib/schema.sql`

### 4. Start Dev Server
```bash
npm run dev
```

Visit: [http://localhost:3000](http://localhost:3000)

---

## 🔐 Activating Auth

Once Supabase credentials are in `.env.local`, replace the body of `src/proxy.ts` with the full Supabase session check from `src/middleware.ts`.

---

## 📊 Target System

- Every member has a monthly revenue target
- Minimum threshold: **70%** achievement required
- System auto-calculates: achieved %, remaining amount, leaderboard rank
- At-Risk alerts trigger when below 70%

---

Built with ❤️ using **Next.js 16**, **TypeScript**, and **Tailwind CSS v4**
