# FoodFun — Full-Stack Food Delivery Platform

FoodFun is a modern food delivery web application with email OTP login, cart & checkout, Razorpay payments, Cash on Delivery, real-time order tracking, and an admin dashboard.

## Tech Stack

- **Frontend:** React, Vite, Redux Toolkit, React Router
- **Backend:** Node.js, Express, MongoDB, Mongoose
- **Payments:** Razorpay
- **Email:** Nodemailer
- **Auth:** JWT + Email OTP

## Quick Start

### 1. Backend Setup

```bash
cd Backend
cp .env.example .env
# Edit .env with your credentials
npm install
npm start
```

Server runs on `http://localhost:4000`

### 2. Frontend Setup

```bash
cd Client
cp .env.example .env
# Edit .env with your API URL and admin email
npm install
npm run dev
```

Client runs on `http://localhost:3000`

## Environment Variables

### Backend (.env)

| Variable | Description |
|----------|-------------|
| `MONGO_URL` | MongoDB connection string |
| `JWT_SECRET` | JWT signing secret |
| `RAZORPAY_KEY_ID` | Razorpay public key |
| `RAZORPAY_KEY_SECRET` | Razorpay secret key |
| `EMAIL_USER` | Nodemailer email |
| `EMAIL_PASS` | Nodemailer app password |
| `CLIENT_URL` | Frontend URL (e.g. http://localhost:3000) |
| `SERVER_URL` | Backend URL (e.g. http://localhost:4000) |
| `ADMIN_EMAIL` | Admin email(s), comma-separated |

### Client (.env)

| Variable | Description |
|----------|-------------|
| `VITE_API_URL` | Backend URL |
| `VITE_ADMIN_EMAIL` | Admin email for dashboard access |
| `VITE_RAZORPAY_KEY_ID` | Razorpay public key |

## Features

- **FoodFun branding** across the entire app
- **Email OTP login** via Nodemailer
- **Guest cart** with login required at checkout
- **Razorpay** online payments + **Cash on Delivery**
- **Order confirmation emails** (OTP, order, payment, COD, delivery updates)
- **Real-time order tracking** with 10-second polling
- **Geolocation** capture at checkout
- **Admin dashboard** — orders, food, categories, users, stats

## API Endpoints

See `Backend/postman/FoodFun.postman_collection.json` for Postman testing.

Key routes:
- `POST /api/v1/sendOtp` — Send OTP
- `POST /api/v1/signUp` — Verify OTP & login
- `GET /api/v1/admin/food-items/browse` — Browse food (search & filter)
- `POST /api/v1/payment/capturePayment` — Create Razorpay order
- `POST /api/v1/payment/verifyPayment` — Verify payment
- `POST /api/v1/cashOnDelivery` — COD order
- `GET /api/v1/order/:orderId` — Order tracking
- `PUT /api/v1/admin/orders/status` — Update order status (admin)

## Admin Access

Set your email in both `ADMIN_EMAIL` (backend) and `VITE_ADMIN_EMAIL` (client). After OTP login, you'll be redirected to the admin dashboard.
