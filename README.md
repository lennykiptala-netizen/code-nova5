# CodeNova — Next.js Fullstack (Vercel-ready)

This project is a Next.js fullstack conversion of CodeNova. It includes:
- Next.js frontend pages (React)
- API routes in `/pages/api` for auth, lessons, and PayPal handling
- MongoDB via Mongoose for users and lessons
- PayPal server-side verification endpoints
- Vercel-ready configuration (vercel.json)

How to run locally:
1. Copy `.env.example` to `.env.local` and fill values.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run MongoDB locally or use a cloud MongoDB and set MONGO_URI.
4. Start dev server:
   ```bash
   npm run dev
   # open http://localhost:3000
   ```

Deploy to Vercel:
- Push to a Git repo and connect to Vercel. Set the environment variables in Vercel dashboard (same keys as `.env.example`).

Notes:
- PayPal integration requires you to create a PayPal app and subscription plan. The merchant email you mentioned: `lennykiptala@gmail.com`.
- This project is a scaffold and demo. For production, enforce HTTPS, secure secrets, and validate webhooks carefully.
