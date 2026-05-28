# Rajif Faishal Habibi — Portfolio

Personal portfolio website built with React, Vite, Tailwind CSS, and Firebase. Features a full admin CMS for managing projects, awards, blog posts, tech stack, comments, and site settings.

## Tech Stack

- **Frontend:** React 19, Vite, Tailwind CSS v4, Motion (Framer Motion)
- **Backend:** Firebase (Firestore, Auth, Storage)
- **UI:** Shadcn/ui (Base UI), Lucide Icons, React Icons (brand icons)
- **Blog:** Markdown rendering via Marked + DOMPurify
- **Forms:** React Hook Form, Zod
- **Charts:** Recharts (admin dashboard)

## Features

### Public Site
- Hero section with typing animation (dynamic from Firestore)
- About section with profile image, description, tags, and live stats
- Tech Stack grid (ordered via drag & drop in admin)
- Projects showcase with category filter and detail modal
- Awards & Certificates gallery with image viewer
- Blog with full Markdown support (fenced code blocks, tables, lists, etc.)
- Blog view counter per post
- Public comment / guestbook (auto-approved, real-time via onSnapshot)
- Footer with brand social icons (WhatsApp, Instagram, TikTok, Discord, LinkedIn, X, GitHub)
- Smooth scroll navigation with sliding indicator
- Responsive design (mobile + desktop)
- Dark premium theme with glassmorphism

### Admin Panel (`/admin/login`)
- Email/password authentication (Firebase Auth)
- Dashboard with content stats and charts
- **Tech Stack:** Add, edit, delete, toggle visibility, drag & drop reorder
- **Projects:** Full CRUD, image upload (thumbnail + gallery), visibility toggle
- **Awards:** Full CRUD, certificate image upload, visibility toggle
- **Blog:** Full CRUD, cover image upload, Markdown content, publish/unpublish, view count
- **Comments:** Moderation (approve/hide/pin/delete), status filter, search
- **Settings:**
  - Site identity (name, headline, subheadline, hero description, focus words)
  - About Me section (description, tags, years of experience)
  - Profile image upload
  - Footer text
  - Social links (GitHub, LinkedIn, Instagram, TikTok, WhatsApp, Discord, X)
  - Seed data script for initial setup
- Image upload to Firebase Storage (drag & drop or URL)

## Getting Started

### Prerequisites
- Node.js 18+
- Firebase project with Firestore, Auth, and Storage enabled

### Installation

```bash
npm install
```

### Configuration

1. Edit `firebase-applet-config.json` with your Firebase project credentials:

```json
{
  "apiKey": "YOUR_API_KEY",
  "authDomain": "YOUR_PROJECT.firebaseapp.com",
  "projectId": "YOUR_PROJECT_ID",
  "storageBucket": "YOUR_PROJECT.firebasestorage.app",
  "messagingSenderId": "YOUR_SENDER_ID",
  "appId": "YOUR_APP_ID",
  "measurementId": "YOUR_MEASUREMENT_ID",
  "firestoreDatabaseId": "(default)"
}
```

> If using a named Firestore database, replace `(default)` with the database ID (e.g. `bonggporto`).

2. Deploy Firestore security rules:
```bash
firebase deploy --only firestore:rules
# For named database:
firebase deploy --only firestore:rules --database YOUR_DB_ID
```

3. Deploy Storage security rules:
```bash
firebase deploy --only storage
```

4. Create an admin user in Firebase Console → Authentication → Users (Email/Password).

### Development

```bash
npm run dev
```

App runs at `http://localhost:3000`.

### Build

```bash
npm run build
```

### First-time Setup

1. Navigate to `/admin/login` and sign in with your admin credentials.
2. Go to **Settings** → click **Run Seed Script** to populate initial data (optional).
3. Or manually add content via the admin panel.

## Project Structure

```
src/
├── app/
│   ├── admin/          # Admin pages (dashboard, CRUD, settings)
│   └── page.tsx        # Public portfolio page
├── components/
│   ├── admin/          # Admin form modals & reusable fields
│   ├── cards/          # Public card components
│   ├── layout/         # Navbar, Footer, AdminLayout, PublicLayout
│   ├── modals/         # Public detail modals
│   ├── sections/       # Public page sections
│   └── ui/             # UI primitives (button, dialog, markdown, etc.)
├── data/
│   └── seed.ts         # Seed data for initial setup
├── lib/
│   ├── firebase.ts     # Firebase initialization
│   └── utils.ts        # Utility functions
├── types/
│   └── index.ts        # TypeScript interfaces
├── App.tsx             # Router configuration
├── main.tsx            # Entry point
└── index.css           # Global styles + Markdown styles
```

## Firebase Rules

- `firestore.rules` — Firestore security rules (read/write permissions per collection)
- `storage.rules` — Storage security rules (public read, admin-only write, 5MB image limit)

## License

Private project. All rights reserved.
