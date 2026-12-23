
import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import './Auth.css'

function Dashboard() {
  const navigate = useNavigate()

  const user = JSON.parse(localStorage.getItem('user') || 'null')
  const token = localStorage.getItem('token')

  const [bookings, setBookings] = useState([])
  const [services, setServices] = useState([])
  const [loading, setLoading] = useState(true)
  const [servicesLoading, setServicesLoading] = useState(true)

  useEffect(() => {
    if (!user?.id || !token || user.role !== 'customer') {
      navigate('/login')
      return
    }

    const fetchData = async () => {
      try {
        const [bookingResponse, serviceResponse] = await Promise.all([
          fetch('http://localhost:5000/api/bookings', {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }),

          fetch('http://localhost:5000/api/services/active')
        ])

        const bookingData = await bookingResponse.json()
        const serviceData = await serviceResponse.json()

        if (!bookingResponse.ok) {
          throw new Error(bookingData.message || 'Failed to fetch bookings')
        }

        if (!serviceResponse.ok) {
          throw new Error(serviceData.message || 'Failed to fetch services')
        }

        setBookings(bookingData)
        setServices(serviceData)

      } catch (error) {
        alert(error.message)
      } finally {
        setLoading(false)
        setServicesLoading(false)
      }
    }

    fetchData()
  }, [])

  const handleCancel = async (bookingId) => {
    try {
      const response = await fetch(
        `http://localhost:5000/api/bookings/${bookingId}/status`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            status: 'Cancelled'
          })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Cancellation failed')
      }

      setBookings((previousBookings) =>
        previousBookings.map((booking) =>
          booking._id === bookingId
            ? { ...booking, status: 'Cancelled' }
            : booking
        )
      )

      alert('Booking cancelled successfully!')

    } catch (error) {
      alert(error.message)
    }
  }

  return (
    <div className="dashboard-container">

      <div className="dashboard-header">
        <div>
          <h1>Welcome, {user?.name || 'Customer'}!</h1>
          <p>Manage your home services from one place.</p>
        </div>

        <Link to="/">Back to Home</Link>
      </div>

      <h2>Available Services</h2>

      {servicesLoading ? (
        <p>Loading available services...</p>
      ) : services.length === 0 ? (
        <p>No services are currently available.</p>
      ) : (
        <div className="dashboard-services">
          {services.map((service) => (
            <div className="dashboard-card" key={service._id}>
              <h3>{service.name}</h3>

              <p>{service.description}</p>

              <h3>Price: ₹{service.price}</h3>

              <button
                onClick={() =>
                  navigate(
                    `/booking?service=${encodeURIComponent(service.name)}`
                  )
                }
              >
                Book Now
              </button>
            </div>
          ))}
        </div>
      )}

      <section className="my-bookings">
        <h2>My Bookings</h2>

        {loading ? (
          <p>Loading bookings...</p>
        ) : bookings.length === 0 ? (
          <p>No bookings available yet.</p>
        ) : (
          <div className="dashboard-services">
            {bookings.map((booking) => (
              <div className="dashboard-card" key={booking._id}>
                <h3>{booking.service}</h3>

                <p>
                  <strong>Address:</strong> {booking.address}
                </p>

                <p>
                  <strong>Date:</strong> {booking.date}
                </p>

                <p>
                  <strong>Time:</strong> {booking.time}
                </p>

                <p>
                  <strong>Status:</strong> {booking.status}
                </p>

                {booking.status === 'Pending' && (
                  <button
                    onClick={() => handleCancel(booking._id)}
                  >
                    Cancel Booking
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

    </div>
  )
}

export default Dashboard
