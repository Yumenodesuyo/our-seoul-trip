# Our Seoul Trip ♡

A pink, mobile-friendly shared Korea trip planner starter built with Next.js + Supabase.

## Included in this first build
- Wishlist categories: places, food, shopping, experiences
- Add a title, notes, social/map URL, contributor, priority
- Shared live list backed by Supabase
- Responsive phone/desktop layout
- Planned sections for schedule, map, budget and memories

## Run locally
1. Install Node.js 20+.
2. Copy `.env.example` to `.env.local`.
3. Create a Supabase project at https://supabase.com.
4. In Supabase SQL Editor, run `supabase/schema.sql`.
5. Copy Project URL and anon/public key into `.env.local`.
6. Run:
   ```bash
   npm install
   npm run dev
   ```
7. Open http://localhost:3000.

## Publish as a link
Deploy this project to Vercel and add the same two environment variables in Project Settings.
The public deployment URL can be shared with Mom.

## Important sharing note
The included SQL policies are deliberately open for a quick prototype. Anyone who obtains the app's public URL can read/write/delete the wishlist. Do not use this policy for private family data in a public launch. Before sharing widely, add a private invite token or Supabase authentication and restrict database policies. For the next iteration, implement image uploads, invitation access, and travel-memory storage.
