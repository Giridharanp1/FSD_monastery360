# Monastery360 — Digital Heritage Platform for Sikkim's Monasteries

A full-stack web platform to explore Sikkim's monasteries virtually with interactive maps, digital archives, audio guides, and cultural events.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 15, TypeScript, Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB + Mongoose |
| Auth | JWT |
| Maps | Leaflet (OpenStreetMap) |
| Media | Cloudinary |
| Notifications | react-hot-toast |

---

## Project Structure

```
monastery360/
├── backend/
│   ├── config/          # DB + Cloudinary config
│   ├── controllers/     # Route handlers
│   ├── middleware/      # JWT auth middleware
│   ├── models/          # Mongoose schemas
│   ├── routes/          # Express routers
│   ├── server.js        # Entry point
│   ├── seed.js          # Sample data seeder
│   └── .env             # Environment variables
│
└── frontend/
    ├── app/
    │   ├── page.tsx              # Home
    │   ├── monasteries/          # Explore + Detail
    │   ├── map/                  # Interactive map
    │   ├── archives/             # Digital archives
    │   ├── events/               # Events + Detail
    │   ├── auth/                 # Login + Register
    │   └── admin/                # Admin dashboard
    ├── components/               # Reusable components
    ├── context/                  # Auth context
    └── lib/                      # Axios instance
```

---

## Setup Instructions

### Prerequisites
- Node.js 18+
- MongoDB Atlas account (or local MongoDB)
- Cloudinary account (optional, for file uploads)

---

### Backend Setup

```bash
cd monastery360/backend
npm install
```

Edit `.env`:
```env
PORT=5000
MONGO_URI=mongodb+srv://<user>:<pass>@cluster.mongodb.net/monastery360
JWT_SECRET=your_secret_key
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
CLIENT_URL=http://localhost:3000
```

Seed the database:
```bash
npm run seed
```

Start the server:
```bash
npm run dev     # development (requires nodemon)
npm start       # production
```

---

### Frontend Setup

```bash
cd monastery360/frontend
npm install
```

Edit `.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

Start the dev server:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## Default Admin Credentials

```
Email:    admin@monastery360.com
Password: admin123
```

---

## API Documentation

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Get current user (protected) |

### Monasteries
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/monasteries` | List all (supports `?search=&region=&type=&page=&limit=`) |
| GET | `/api/monasteries/:id` | Get single monastery |
| POST | `/api/monasteries` | Create (admin) |
| PUT | `/api/monasteries/:id` | Update (admin) |
| DELETE | `/api/monasteries/:id` | Delete (admin) |

### Archives
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/archives` | List all (supports `?search=&type=&monasteryId=`) |
| GET | `/api/archives/:id` | Get single archive |
| POST | `/api/archives` | Create (admin) |
| PUT | `/api/archives/:id` | Update (admin) |
| DELETE | `/api/archives/:id` | Delete (admin) |

### Events
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/events` | List all (supports `?category=&upcoming=true`) |
| GET | `/api/events/:id` | Get single event |
| POST | `/api/events` | Create (admin) |
| PUT | `/api/events/:id` | Update (admin) |
| DELETE | `/api/events/:id` | Delete (admin) |
| POST | `/api/events/:id/book` | Book event seats |

### Reviews
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/reviews/monastery/:id` | Get reviews for monastery |
| POST | `/api/reviews` | Add review (protected) |
| DELETE | `/api/reviews/:id` | Delete review (owner/admin) |

---

## Deployment

### Frontend → Vercel
```bash
cd frontend
vercel --prod
```
Set env var: `NEXT_PUBLIC_API_URL=https://your-backend.onrender.com/api`

### Backend → Render
1. Connect GitHub repo
2. Set root directory to `monastery360/backend`
3. Build command: `npm install`
4. Start command: `node server.js`
5. Add all `.env` variables in Render dashboard

### Database → MongoDB Atlas
1. Create free cluster at [mongodb.com/atlas](https://mongodb.com/atlas)
2. Whitelist `0.0.0.0/0` for Render
3. Copy connection string to `MONGO_URI`

---

## Features

- ✅ Interactive map with Leaflet + OpenStreetMap
- ✅ Monastery explore with search + filters
- ✅ Monastery detail with gallery, audio guide, map embed
- ✅ Digital archives with preview modal (image/PDF/audio)
- ✅ Cultural events with booking system
- ✅ JWT authentication (login/register)
- ✅ Admin dashboard (CRUD for monasteries, archives, events)
- ✅ User reviews with star ratings
- ✅ Fully responsive design
- ✅ SSR with Next.js App Router
