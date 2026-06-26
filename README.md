# QuickBite. - Food Delivery Web Application

QuickBite is a fully-featured, modern, and mobile-responsive food delivery application built using the MERN stack (MongoDB, Express, React, Node.js). It includes a client portal for ordering food items and an admin dashboard for menu management and order tracking.

---

## 🚀 Key Features

* **Client Portal (Frontend)**:
  * Sleek brand identity and clean responsive navigation.
  * Category-based menu filtering (Salads, Rolls, Desserts, Sandwich, Pasta, Noodles, etc.).
  * Real-time shopping cart calculation and checkout form.
  * Simulated Razorpay payment gateway checkout flow.
  * Live status tracking page for customer orders.
* **Admin Dashboard**:
  * Real-time order monitoring dashboard.
  * Status updates (Food Processing $\rightarrow$ Out for delivery $\rightarrow$ Delivered).
  * Add new food items with image uploads.
  * List and remove existing food items.
* **Backend REST API**:
  * Express.js router with MongoDB integration.
  * Authentication middleware using JSON Web Tokens (JWT) and passwords encrypted via bcrypt.
  * Razorpay payment generation & signature verification.
  * Node.js seeder script to populate menu items.

---

## 🛠️ Technology Stack

* **Frontend & Admin**: React.js, Vite, Axios, React Router, CSS Variables (mobile responsive)
* **Backend**: Node.js, Express.js, Multer (image uploads), Mongoose, JSON Web Tokens (JWT)
* **Database**: MongoDB (Local or Atlas)

---

## 📂 Project Structure

```text
├── admin/          # Admin Dashboard (React + Vite)
├── backend/        # REST API & Database Models (Node + Express)
│   ├── config/     # Database Connection Config
│   ├── controllers/# Business logic / handlers
│   ├── middleware/ # JWT Authentication checks
│   ├── models/     # Mongoose Schemas (User, Food, Order)
│   ├── routes/     # Express Route declarations
│   └── uploads/    # Uploaded food item images
└── frontend/       # Customer Front-end Portal (React + Vite)
```

---

## ⚙️ Running Locally

### 1. Prerequisites
Ensure you have the following installed on your machine:
* [Node.js](https://nodejs.org/) (v16+)
* [MongoDB](https://www.mongodb.com/) (running locally on port `27017` or configured via `.env`)

### 2. Database Seeding (Optional)
To pre-populate your MongoDB database with the default menu of 32 food items:
```bash
cd backend
npm install
node seed.js
```

### 3. Run Backend API
```bash
cd backend
npm run server
```
*The server will run on `http://localhost:4000`.*

### 4. Run Customer Portal (Frontend)
```bash
cd frontend
npm install
npm run dev
```
*The frontend will run on `http://localhost:5173` (or next free port).*

### 5. Run Admin Dashboard
```bash
cd admin
npm install
npm run dev
```
*The admin panel will run on `http://localhost:5174` (or next free port).*

---

## 💳 Testing the Checkout Flow

1. Open **`http://localhost:5173`**, click **Sign In** and select **Sign Up** to register a test user.
2. Add food items to your cart, go to **Cart**, and click **PROCEED TO CHECKOUT**.
3. Fill in your address details and submit.
4. An automated browser alert will prompt you to simulate a Razorpay checkout. Click **OK** to simulate successful verification.
5. You will be redirected to the **My Orders** page.
6. Open the Admin Panel at **`http://localhost:5174/orders`**, locate the order, and change the status dropdown to **Delivered**.
7. Go back to the customer portal and verify that the status badge updates to **Delivered** in real-time.
