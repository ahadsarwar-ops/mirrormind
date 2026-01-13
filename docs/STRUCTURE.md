# MirrorMind Project Structure

## Directory Structure

```
mirrormind project/
├── app/                    # Next.js App Router pages
│   ├── api/               # API routes
│   │   ├── analyses/      # Analysis endpoints
│   │   ├── auth/          # Authentication endpoints
│   │   ├── challenge/     # Challenge endpoints
│   │   ├── dashboard/     # Dashboard endpoints
│   │   ├── products/      # Product endpoints
│   │   └── upload/        # Upload endpoints
│   ├── auth/              # Auth pages (signin, signup)
│   ├── challenge/          # Challenge page
│   ├── dashboard/         # Dashboard page
│   ├── pricing/           # Pricing page
│   ├── products/           # Products page
│   ├── results/           # Results page
│   ├── upload/            # Upload page
│   ├── layout.tsx         # Root layout (includes Navbar & Footer)
│   ├── page.tsx           # Homepage
│   └── globals.css        # Global styles
│
├── components/            # React components
│   ├── ui/               # UI components (Button, Card, Badge)
│   ├── Footer.tsx        # Footer component
│   ├── Navbar.tsx        # Navigation bar
│   ├── Providers.tsx    # Context providers
│   └── SocialShare.tsx   # Social sharing component
│
├── hooks/                # Custom React hooks
│   └── use-api.ts        # API call hook
│
├── constants/            # App constants and configuration
│   ├── api-config.ts     # API configuration
│   └── index.ts          # App constants
│
├── lib/                  # Utility libraries
│   ├── prisma.ts         # Prisma client
│   ├── storage.ts        # Storage utilities
│   ├── stripe.ts         # Stripe integration
│   └── api-utils.ts      # API utilities
│
├── types/                # TypeScript type definitions
│   └── index.ts          # Type exports
│
├── public/               # Static assets
│   └── uploads/          # User uploads
│
├── docs/                 # Documentation files
│   └── *.md             # All markdown documentation
│
├── prisma/               # Prisma schema and migrations
├── backend/              # Express backend (if used)
├── scripts/              # Build and utility scripts
│
├── package.json          # Dependencies
├── tsconfig.json         # TypeScript configuration
├── tailwind.config.ts    # Tailwind CSS configuration
├── next.config.js        # Next.js configuration
└── README.md             # Main README
```

## Key Improvements Made

### 1. **Documentation Organization**
- Moved all markdown documentation files to `docs/` folder
- Kept only `README.md` in root for quick reference

### 2. **Component Organization**
- Added Footer to root layout (was missing)
- UI components organized in `components/ui/`
- Shared components in `components/`

### 3. **Hooks Organization**
- Created `hooks/` folder for custom React hooks
- Moved `use-api.ts` from `lib/` to `hooks/`

### 4. **Constants Organization**
- Created `constants/` folder for app-wide constants
- Moved `api-config.ts` to `constants/`
- Created `constants/index.ts` for shared constants

### 5. **Import Path Improvements**
- Fixed API route imports to use absolute paths (`@/app/api/auth/...`)
- Updated hook imports to use new `@/hooks/` path
- All imports now use consistent `@/` alias

### 6. **Structure Best Practices**
- Clear separation of concerns
- Consistent naming conventions
- Proper folder hierarchy
- Easy to navigate and maintain

## Import Paths Reference

```typescript
// Components
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import Button from '@/components/ui/Button'

// Hooks
import { useApiCall } from '@/hooks/use-api'

// Constants
import { API_BASE_URL, ROUTES } from '@/constants'
import { apiCall } from '@/constants/api-config'

// Libraries
import prisma from '@/lib/prisma'

// Types
import type { User } from '@/types'
```

## Next Steps (Optional Improvements)

1. **Create `utils/` folder** for helper functions
2. **Add `middleware.ts`** for route protection
3. **Create `config/` folder** for environment-specific configs
4. **Add `__tests__/` folders** for tests
5. **Create `styles/` folder** if CSS grows larger


