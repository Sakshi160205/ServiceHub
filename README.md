# ServiceHub – Home Service Booking Platform

ServiceHub is a full-stack MERN application that connects customers with home service providers. It allows users to explore available services, book appointments, and manage bookings through a simple, responsive, and user-friendly platform.

## Features

### Customer
- User registration and login
- Browse available home services
- Book home service appointments
- View booking history
- Cancel bookings
- Manage customer dashboard

### Service Provider
- Provider login and profile management
- View customer bookings
- Accept or reject booking requests
- Mark bookings as completed
- Manage provider dashboard

### Admin
- Admin authentication
- View platform statistics
- Manage users and bookings
- Add and edit services
- Activate and deactivate services
- Delete services
- Manage admin dashboard

## Technologies Used

| Category | Technologies |
|---|---|
| Frontend | React.js, JavaScript, HTML5, CSS3, React Router |
| Backend | Node.js, Express.js, REST APIs |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcryptjs |
| Tools | Visual Studio Code, MongoDB Compass, Postman, Git, GitHub |

## Project Structure

```text
ServiceHub/
│
├── backend/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── createAdmin.js
│   ├── package.json
│   └── server.js
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── pages/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   └── package.json
│
├── .gitignore
└── README.md
```

## Installation & Setup

### 1. Clone the Repository

```bash
git clone https://github.com/Sakshi160205/ServiceHub.git
cd ServiceHub
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder and configure the following environment variables:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

Start the backend server using the appropriate script defined in `backend/package.json`.

### 3. Frontend Setup

Open a new terminal and navigate to the frontend directory:

```bash
cd frontend
npm install
npm run dev
```

Open the application in your browser:

**http://localhost:5173**

## Application Modules

- Customer Dashboard
- Service Provider Dashboard
- Admin Dashboard
- User Authentication
- Service Management
- Booking Management
- Provider Profile Management
- Platform Statistics

## Future Enhancements

- Online payment integration
- Email notifications
- Customer reviews and ratings
- Real-time booking notifications

## Author

**Sakshi Khedkar**

B.E. Computer Engineering

GitHub: [Sakshi160205](https://github.com/Sakshi160205)

**Project Repository:** [ServiceHub – GitHub](https://github.com/Sakshi160205/ServiceHub)

---

*ServiceHub – Making Home Services Simple & Reliable.*
