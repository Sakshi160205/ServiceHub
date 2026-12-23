
import { useState, useEffect } from 'react'
import { Routes, Route, Link, useNavigate } from 'react-router-dom'

import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import Booking from './pages/Booking'
import ProviderDashboard from './pages/ProviderDashboard'
import AdminDashboard from './pages/AdminDashboard'

import './App.css'

function Home() {
  const navigate = useNavigate()

  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('user')
    return savedUser ? JSON.parse(savedUser) : null
  })

  const [services, setServices] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Fetch active services from backend
  useEffect(() => {
    const fetchServices = async () => {
      try {
        const response = await fetch(
          'http://localhost:5000/api/services/active'
        )

        if (!response.ok) {
          throw new Error('Unable to load services')
        }

        const data = await response.json()
        setServices(data)
      } catch (error) {
        setError(error.message)
      } finally {
        setLoading(false)
      }
    }

    fetchServices()
  }, [])

  // Logout Function
  const handleLogout = () => {
    localStorage.removeItem('user')
    localStorage.removeItem('token')

    setUser(null)

    alert('Logged out successfully!')
    navigate('/login')
  }

  return (
    <div className="app">

      {/* Navbar */}
      <nav className="navbar">
        <h2>ServiceHub</h2>

        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#services">Services</a>
          <a href="#about">About</a>

          {user ? (
            <>
              <span>Welcome, {user.name}</span>

              <button onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login">
                <button>Login</button>
              </Link>

              <Link to="/register">
                <button>Register</button>
              </Link>
            </>
          )}
        </div>
      </nav>

    {/* Hero Section */}
    <section className="hero" id="home">
      <div className="hero-content">

        <span className="hero-tag">
          ✦ YOUR HOME SERVICE PARTNER
        </span>

        <h1>
          Your Home Deserves
          <br />
          <span> The Best Care</span>
        </h1>

        <p>
          From everyday cleaning to essential home repairs,
          find the right professionals for all your home needs.
          Simple booking, convenient service management.
        </p>

        <div className="hero-buttons">
          <a href="#services">
            <button className="hero-primary-btn">
              Explore Services →
            </button>
          </a>

          <Link to="/register">
            <button className="hero-secondary-btn">
              Get Started
            </button>
          </Link>
        </div>

        <div className="hero-highlights">
          <div>
            <span>✓</span>
            Easy Booking
          </div>

          <div>
            <span>✓</span>
            Multiple Services
          </div>

          <div>
            <span>✓</span>
            Convenient Management
          </div>
        </div>

      </div>
    </section>

      {/* Dynamic Services Section */}
      <section className="services" id="services">

        <h2>Our Popular Services</h2>

        {loading ? (
          <p>Loading services...</p>
        ) : error ? (
          <p>{error}</p>
        ) : services.length === 0 ? (
          <p>No services are currently available.</p>
        ) : (
          <div className="service-list">

            {services.map((service) => (
              <div className="service-card" key={service._id}>

                <img
                  className="service-image"
                  src={
                      {
                        cleaning:
                          "https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=600",

                        "ac repair":
                          "https://images.unsplash.com/photo-1792799881226-e841c0f9c125?auto=format&fit=crop&w=600",

                        plumbing:
                          "https://images.unsplash.com/photo-1746095792963-74106bae8658?auto=format&fit=crop&w=600",

                        electrician:
                          "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=600",

                        "pest control":
                          "https://lscdn.azureedge.net/biz-live/img/photos-11321351-1680262448216-4147.jpeg",

                        "washing machine repair":
                          "https://images.unsplash.com/photo-1626806787461-102c1bfaaea1?w=600",

                        painting:
                          "https://images.unsplash.com/photo-1562259949-e8e7689d7828?w=600",

                        carpentry:
                          "https://images.unsplash.com/photo-1620626011761-996317b8d101?w=600"
                      }
                    [service.name.toLowerCase()] ||
                    "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=600"
                  }
                  alt={service.name}
                />

                <h3>{service.name}</h3>

                <p>{service.description}</p>

                <p>
                  <strong>Price: ₹{service.price}</strong>
                </p>

                <button onClick={() => navigate('/booking')}>
                  Book Now
                </button>

              </div>
            ))}

          </div>
        )}

      </section>

      {/* About Section */}
      <section className="about" id="about">

        <div className="about-container">

          <div className="about-heading">
            <span className="about-tag">ABOUT SERVICEHUB</span>

            <h2>
              Making Home Services
              <span> Simple & Reliable</span>
            </h2>

            <p>
              ServiceHub is an online home service booking platform
              designed to make your everyday life easier. We connect
              customers with skilled service providers for convenient,
              reliable and hassle-free home maintenance.
            </p>
          </div>

          <div className="about-cards">

            <div className="about-card">
              <div className="about-icon">🏠</div>
              <h3>All Services in One Place</h3>
              <p>
                From cleaning and plumbing to electrical repairs,
                find different home services through one platform.
              </p>
            </div>

            <div className="about-card">
              <div className="about-icon">🤝</div>
              <h3>Easy Booking</h3>
              <p>
                Browse available services, select your requirement
                and book a service with just a few clicks.
              </p>
            </div>

            <div className="about-card">
              <div className="about-icon">👨‍🔧</div>
              <h3>Skilled Service Providers</h3>
              <p>
                Connect with service providers and manage your
                bookings conveniently.
              </p>
            </div>

            <div className="about-card">
              <div className="about-icon">📱</div>
              <h3>Convenient Management</h3>
              <p>
                Track bookings, manage service requests and
                stay updated through your dashboard.
              </p>
            </div>

          </div>

          <div className="about-bottom">
            <h3>Your Home, Our Priority!</h3>
            <p>
              We aim to make home service management simple,
              accessible and convenient for everyone.
            </p>

            <a href="#services">
              <button>Explore Our Services →</button>
            </a>
          </div>

        </div>

      </section>

      {/* Footer */}
      <footer className="main-footer">

        <div className="footer-container">

          <div className="footer-column footer-brand">
            <h2>Service<span>Hub</span></h2>

            <p>
              Your trusted partner for everyday home services.
              We make home maintenance simple, convenient
              and accessible through one platform.
            </p>

            <div className="footer-social">
              <a href="https://www.facebook.com/" target="_blank" rel="noreferrer">f</a>
              <a href="https://www.instagram.com/" target="_blank" rel="noreferrer">◎</a>
              <a href="https://www.linkedin.com/" target="_blank" rel="noreferrer">in</a>
            </div>
          </div>

          <div className="footer-column">
            <h3>Quick Links</h3>
            <a href="#home">Home</a>
            <a href="#about">About Us</a>
            <a href="#services">Our Services</a>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </div>



          <div className="footer-column">
            <h3>Contact Us</h3>
            <p>📍 Ahilyanagar, Maharashtra, India</p>
            <p>📧 support@servicehub.com</p>
            <p>🕒 Monday – Saturday</p>
            <p>⏰ 9:00 AM – 6:00 PM</p>
          </div>

        </div>

        <div className="footer-bottom">
          <p>© 2026 ServiceHub. All Rights Reserved.</p>
          <p>Made with ❤️ for better home services.</p>
        </div>

      </footer>

    </div>
  )
}

// Main App Component
function App() {
  return (
    <Routes>

      <Route path="/" element={<Home />} />

      <Route path="/login" element={<Login />} />

      <Route path="/register" element={<Register />} />

      <Route path="/dashboard" element={<Dashboard />} />

      <Route path="/booking" element={<Booking />} />

      <Route path="/admin-dashboard" element={<AdminDashboard />} />

      <Route
        path="/provider-dashboard"
        element={<ProviderDashboard />}
      />

    </Routes>
  )
}

export default App
