# Supabase Setup Guide — Monastery360

## Step 1: Get Your API Keys

1. Go to https://supabase.com/dashboard/project/vzqmwothflfwbpbmlenb/settings/api
2. Copy the following values:

| Key | Where to find |
|-----|--------------|
| `SUPABASE_URL` | Project URL (already set: `https://vzqmwothflfwbpbmlenb.supabase.co`) |
| `SUPABASE_ANON_KEY` | `anon` `public` key |
| `SUPABASE_SERVICE_ROLE_KEY` | `service_role` key (keep secret — backend only) |

---

## Step 2: Run the SQL Schema

1. Go to: https://supabase.com/dashboard/project/vzqmwothflfwbpbmlenb/sql/new
2. Paste the entire contents of `backend/schema.sql`
3. Click **Run**

This creates all tables, indexes, RLS policies, and helper functions.

---

## Step 3: Create Storage Buckets

Go to: https://supabase.com/dashboard/project/vzqmwothflfwbpbmlenb/storage/buckets

Create these 3 buckets (all **public**):

| Bucket Name | Purpose |
|-------------|---------|
| `images` | Monastery images, archive images |
| `audio` | Audio guide files |
| `archives` | PDF documents |

For each bucket → Settings → Make public ✓

---

## Step 4: Configure Environment Variables

### Backend (`monastery360/backend/.env`)
```env
PORT=5000
SUPABASE_URL=https://vzqmwothflfwbpbmlenb.supabase.co
SUPABASE_SERVICE_ROLE_KEY=<your_service_role_key>
SUPABASE_ANON_KEY=<your_anon_key>
CLIENT_URL=http://localhost:3000
```

### Frontend (`monastery360/frontend/.env.local`)
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_SUPABASE_URL=https://vzqmwothflfwbpbmlenb.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<your_anon_key>
```

---

## Step 5: Seed the Database

```bash
cd monastery360/backend
npm run seed
```

Expected output:
```
✓ Cleared existing data
✓ Admin auth user created
✓ Admin profile upserted
✓ Inserted 6 monasteries
✓ Inserted monastery media
✓ Inserted archives
✓ Inserted events
✅ Seeding complete!
Admin credentials:
  Email:    admin@monastery360.com
  Password: admin123
```

---

## Step 6: Enable Realtime (for live reviews)

Go to: https://supabase.com/dashboard/project/vzqmwothflfwbpbmlenb/database/replication

Under **Source**, enable replication for the `reviews` table.

---

## Step 7: Run the Application

```bash
# Terminal 1 — Backend
cd monastery360/backend
npm run dev

# Terminal 2 — Frontend
cd monastery360/frontend
npm run dev
```

Open http://localhost:3000

---

## RLS Policy Summary

| Table | Public Read | Auth Write | Admin Only |
|-------|------------|------------|------------|
| monasteries | ✅ | ❌ | ✅ (via service role) |
| monastery_media | ✅ | ❌ | ✅ |
| archives | ✅ | ❌ | ✅ |
| events | ✅ | ❌ | ✅ |
| event_bookings | ✅ | ✅ | — |
| reviews | ✅ | ✅ (own) | ✅ (delete any) |
| users | own only | own only | ✅ |

> The backend uses the `service_role` key which bypasses RLS entirely.
> The frontend uses the `anon` key which respects RLS.
