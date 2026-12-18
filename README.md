# DarshanEase - Temple Darshan Booking (MERN)

Roles: Devotee, Temple Organizer, Admin.

## Requirements
Node.js 18+, MongoDB (local or Atlas).

## Run
Backend:
    cd backend
    npm install
    (edit .env: MONGO_URI, JWT_SECRET)
    npm run seed      # creates admin: admin@darshanease.com / admin123
    npm run dev       # http://localhost:5000

Frontend (new terminal):
    cd frontend
    npm install
    npm run dev       # http://localhost:5173

## Demo flow
1. Sign up as Organizer -> add a temple with Normal + VIP categories.
2. Sign up as Devotee -> open the temple -> book -> My bookings -> Download PDF (QR code).
3. Log in as Admin -> view/edit/delete devotees and organizers.

## Features by module
- Auth: bcrypt + JWT, role-based middleware
- Organizer: temple CRUD, image upload (Multer), timings, darshan categories/prices, services, bookings, revenue stats (MongoDB aggregation)
- Devotee: browse/search temples, booking with server-side total (5% convenience charge), history, PDF + QR confirmation
- Admin: stats (aggregation), manage users
