# Safe Space Finder 🏳️‍🌈

A Next.js 14 web application that helps users identify inclusive, accessible, and welcoming public spaces for underrepresented communities.

## 🚀 Tech Stack

- **Framework**: Next.js 14 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Database**: Supabase (PostgreSQL) with Prisma ORM
- **Authentication**: NextAuth.js (Email Magic Link + Google OAuth)
- **Maps**: Google Maps API
- **UI Components**: Custom components with shadcn/ui patterns
- **State Management**: React Hooks
- **Deployment**: Vercel-ready

## ✨ Features

### Core Features
- 🔍 **Advanced Search** - Multi-criteria search with intelligent filters
- 🗺️ **Interactive Maps** - Location-based space discovery with Google Maps
- 📍 **Geolocation** - Automatic location detection with browser GPS
- ⭐ **Ratings & Reviews** - Community-driven space ratings
- 🏷️ **Smart Filtering** - Filter by accessibility, amenities, features, and community focus
- 📱 **Responsive Design** - Mobile-first, accessible design (WCAG compliant)

### Community Features
- 👥 **User Profiles** - Personalized user accounts
- 💬 **Support Groups** - Create and join community support groups
- 📅 **Events** - Browse and attend community events
- 🆘 **Crisis Support** - 24/7 crisis resources and hotlines
- 🏥 **Telehealth** - Virtual health services integration

### Business Features
- 📊 **Analytics Dashboard** - Space owners can track visits and reviews
- 📅 **Booking System** - Integrated booking and reservation system
- ✅ **Verification System** - Verified safe spaces with trust badges
- 🎯 **AI Recommendations** - Personalized space suggestions

## 📋 Prerequisites

- Node.js 18+ and npm
- Supabase account (free tier works)
- Google Cloud account (for Maps API)
- Git

## 🛠️ Installation

### 1. Clone the Repository

```bash
git clone https://github.com/unpairedelectron/spaceefinder.git
cd spaceefinder
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Environment Setup

Copy the environment template:

```bash
cp .env.local.template .env.local
```

Generate secure secrets:

```bash
node scripts/generate-secrets.js
```

### 4. Configure Environment Variables

Edit `.env.local` with your credentials:

```env
# Database - Supabase
DATABASE_URL="postgresql://..."
DIRECT_URL="postgresql://..."
NEXT_PUBLIC_SUPABASE_URL="https://your-project.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="your-anon-key"
SUPABASE_SERVICE_ROLE_KEY="your-service-role-key"

# NextAuth.js
NEXTAUTH_URL="http://localhost:3001"
NEXTAUTH_SECRET="generated-secret"

# Google Maps API
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY="your-google-maps-key"

# Google OAuth (Optional)
GOOGLE_CLIENT_ID="your-client-id"
GOOGLE_CLIENT_SECRET="your-client-secret"

# Email (Optional - for magic links)
EMAIL_SERVER="smtp://username:password@smtp.example.com:587"
EMAIL_FROM="noreply@example.com"
```

### 5. Database Setup

Generate Prisma client:

```bash
npx prisma generate
```

Push database schema to Supabase:

```bash
npx prisma db push
```

Seed the database with sample data:

```bash
npm run seed
```

### 6. Run Development Server

```bash
npm run dev
```

Visit `http://localhost:3001`

## 📁 Project Structure

```
safespacefinder/
├── src/
│   ├── app/                    # Next.js 14 App Router
│   │   ├── api/               # API routes
│   │   ├── auth/              # Authentication pages
│   │   ├── search/            # Search functionality
│   │   ├── spaces/            # Space pages
│   │   ├── community/         # Community features
│   │   ├── booking/           # Booking system
│   │   └── admin/             # Admin dashboard
│   ├── components/            # React components
│   │   ├── search/           # Search components
│   │   ├── ui/               # UI components
│   │   ├── filters/          # Filter components
│   │   └── debug/            # Debug tools
│   ├── lib/                   # Utilities and configurations
│   │   ├── db/               # Database utilities
│   │   ├── auth/             # Auth utilities
│   │   └── utils/            # Helper functions
│   ├── hooks/                 # Custom React hooks
│   └── types/                 # TypeScript definitions
├── prisma/                    # Database schema
├── public/                    # Static assets
├── scripts/                   # Utility scripts
└── supabase/                  # Supabase configurations

```

## 🔑 API Keys Setup

### Supabase Setup
1. Create project at [supabase.com](https://supabase.com)
2. Get connection strings from Settings → Database
3. Get API keys from Settings → API

### Google Maps API
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Enable these APIs:
   - Maps JavaScript API
   - Geocoding API
   - Places API
3. Create API key and add to `.env.local`

### Google OAuth (Optional)
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create OAuth 2.0 credentials
3. Add authorized redirect: `http://localhost:3001/api/auth/callback/google`

## 🧪 Testing

The app includes a debug page for testing geolocation:

```
http://localhost:3001/debug
```

Features:
- Visual debug panel with status indicators
- Permission checker
- Manual geolocation test
- Console logging with emoji markers

## 🚀 Deployment

### Vercel (Recommended)

1. Push code to GitHub
2. Import project in Vercel
3. Add environment variables
4. Deploy

```bash
npm run build
```

### Docker

```bash
docker-compose up
```

## 🐛 Troubleshooting

### Geolocation Not Working
- Check browser permissions (click lock icon in address bar)
- Enable location services in OS settings
- Use HTTPS or localhost (required for geolocation)
- Check console for detailed logs with emoji markers

### Google Maps API Errors
- App works without Google Maps API (shows "Your Location" instead)
- Verify API key is correct
- Enable required APIs in Google Cloud Console
- Check API usage limits

### Database Connection Issues
- Verify Supabase credentials
- Check if IP is allowed in Supabase
- Run `npx prisma generate` after schema changes

## 📖 Key Commands

```bash
# Development
npm run dev              # Start dev server
npm run build           # Build for production
npm run start           # Start production server

# Database
npx prisma generate     # Generate Prisma client
npx prisma db push      # Push schema to database
npx prisma studio       # Open database GUI
npm run seed            # Seed database

# Utilities
node scripts/generate-secrets.js  # Generate auth secrets
node test-supabase.js            # Test database connection
```

## 🎨 Recent Updates

### UI Improvements
- ✅ Replaced light grey text with black for better readability
- ✅ WCAG AA compliant contrast ratios
- ✅ Improved accessibility across 60+ components

### Bug Fixes
- ✅ Fixed Google Maps API "Failed to fetch" error
- ✅ Added triple-layer error handling for network calls
- ✅ Graceful fallback when geolocation fails
- ✅ Enhanced debug tools and logging

## 🤝 Contributing

This is a community-focused project. Contributions are welcome!

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

MIT License - See LICENSE file for details

## 🔗 Links

- **Repository**: https://github.com/unpairedelectron/spaceefinder
- **Issues**: https://github.com/unpairedelectron/spaceefinder/issues
- **Supabase**: https://supabase.com
- **Next.js**: https://nextjs.org

## 💡 Support

For issues and questions:
- Open an issue on GitHub
- Check the debug page: `/debug`
- Review console logs (F12)

---

Built with ❤️ for inclusive communities
