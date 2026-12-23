# ServiceHub – Home Service Booking Platform

ServiceHub is a MERN Stack web application that connects customers with home service providers. Users can explore services, book appointments, and manage their bookings through a simple and user-friendly platform.

## Features

### Customer
- User registration and login
- Browse available home services
- Book home services
- View booking history
- Cancel bookings
- Manage customer dashboard

### Service Provider
- Provider login
- Manage provider profile
- View customer bookings
- Accept or reject bookings
- Mark bookings as completed

### Admin
- Admin authentication
- View platform statistics
- Manage users and bookings
- Add, edit, activate and deactivate services
- Delete services

## Technologies Used

**Frontend**
- React.js
- JavaScript
- HTML5
- CSS3
- React Router

**Backend**
- Node.js
- Express.js
- REST APIs
- JWT Authentication
- bcryptjs

**Database**
- MongoDB
- Mongoose

**Tools**
- Visual Studio Code
- MongoDB Compass
- Postman
- Git & GitHub

## Project Structure

```text
ServiceHub/
│
├── backend/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── .env
│   └── server.js
│
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── main.jsx
│   └── package.json
│
├── .gitignore
└── README.md
```

## Installation and Setup

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd ServiceHub
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder and configure:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

Start the backend:

```bash
npm start
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the application:

http://localhost:5173

## Application Modules

- Customer Dashboard
- Service Provider Dashboard
- Admin Dashboard
- Service Management
- Booking Management
- Authentication System

## Future Enhancements

- Online payment integration
- Email notifications
- Customer reviews and ratings
- Real-time booking notifications

## Author

**Sakshi Khedkar**

B.E. Computer Engineering

GitHub: https://github.com/Sakshi160205

---

*ServiceHub – Making Home Services Simple & Reliable.*