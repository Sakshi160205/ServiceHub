# ServiceHub – Home Service Booking Platform

ServiceHub is a full-stack MERN application that connects customers with home service providers. It allows users to explore services, book appointments, and manage bookings through a simple and user-friendly platform.

## Features

### Customer
- User registration and login
- Browse available home services
- Book and manage appointments
- View booking history
- Cancel bookings

### Service Provider
- Manage provider profile
- View customer bookings
- Accept or reject bookings
- Mark bookings as completed

### Admin
- View platform statistics
- Manage users and bookings
- Add, edit, activate and deactivate services
- Delete services

## Technologies Used

| Category | Technologies |
|---|---|
| Frontend | React.js, JavaScript, HTML5, CSS3, React Router |
| Backend | Node.js, Express.js, REST APIs |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcryptjs |
| Tools | VS Code, MongoDB Compass, Postman, Git, GitHub |

## Project Structure

```text
ServiceHub/
├── backend/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   └── server.js
├── frontend/
│   └── src/
│       ├── pages/
│       ├── App.jsx
│       ├── App.css
│       └── main.jsx
├── .gitignore
└── README.md
```

## Installation & Setup

**1. Clone the repository**

```bash
git clone https://github.com/Sakshi160205/ServiceHub.git
cd ServiceHub
```

**2. Backend setup**

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

Start the backend using the start script configured in `package.json`.

**3. Frontend setup**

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

GitHub: [Sakshi160205](https://github.com/Sakshi160205)

---

*ServiceHub – Making Home Services Simple & Reliable.*
