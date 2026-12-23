
import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import './Auth.css'

function ProviderDashboard() {
  const navigate = useNavigate()

  const user = JSON.parse(localStorage.getItem('user') || 'null')
  const token = localStorage.getItem('token')

  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [profileMessage, setProfileMessage] = useState('')

  const [profile, setProfile] = useState({
    name: '',
    phone: '',
    serviceType: '',
    address: '',
    availability: 'Available'
  })

  useEffect(() => {
    if (!user?.id || !token || user.role !== 'provider') {
      navigate('/login')
      return
    }

    const fetchData = async () => {
      try {
        const headers = {
          Authorization: `Bearer ${token}`
        }

        const [profileResponse, bookingsResponse] = await Promise.all([
          fetch('http://localhost:5000/api/provider/profile', { headers }),
          fetch('http://localhost:5000/api/bookings/provider', { headers })
        ])

        const profileData = await profileResponse.json()
        const bookingsData = await bookingsResponse.json()

        if (!profileResponse.ok) {
          throw new Error(profileData.message || 'Failed to fetch profile')
        }

        if (!bookingsResponse.ok) {
          throw new Error(bookingsData.message || 'Failed to fetch bookings')
        }

        setProfile({
          name: profileData.name || '',
          phone: profileData.phone || '',
          serviceType: profileData.serviceType || '',
          address: profileData.address || '',
          availability: profileData.availability || 'Available'
        })

        setBookings(bookingsData)

      } catch (error) {
        alert(error.message)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  const handleProfileChange = (e) => {
    setProfile({
      ...profile,
      [e.target.name]: e.target.value
    })
  }

  const handleProfileSubmit = async (e) => {
    e.preventDefault()
    setProfileMessage('')

    try {
      const response = await fetch(
        'http://localhost:5000/api/provider/profile',
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify(profile)
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Profile update failed')
      }

      setProfile({
        name: data.provider.name || '',
        phone: data.provider.phone || '',
        serviceType: data.provider.serviceType || '',
        address: data.provider.address || '',
        availability: data.provider.availability || 'Available'
      })

      localStorage.setItem(
        'user',
        JSON.stringify({
          ...user,
          name: data.provider.name
        })
      )

      setProfileMessage('Profile updated successfully!')

    } catch (error) {
      setProfileMessage(error.message)
    }
  }

  const updateStatus = async (bookingId, newStatus) => {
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
            status: newStatus
          })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Status update failed')
      }

      setBookings((previousBookings) =>
        previousBookings.map((booking) =>
          booking._id === bookingId
            ? {
                ...booking,
                status: newStatus,
                provider: newStatus === 'Accepted'
                  ? user.id
                  : booking.provider
              }
            : booking
        )
      )

      alert(`Booking ${newStatus.toLowerCase()} successfully!`)

    } catch (error) {
      alert(error.message)
    }
  }

  return (
    <div className="dashboard-container">

      <div className="dashboard-header">
        <div>
          <h1>Welcome, {profile.name || user?.name || 'Provider'}!</h1>
          <p>Manage your profile and customer bookings.</p>
        </div>

        <Link to="/">Back to Home</Link>
      </div>

      <h2>My Provider Profile</h2>

      <div className="dashboard-card">
        <form onSubmit={handleProfileSubmit}>

          <label>Full Name</label>
          <input
            type="text"
            name="name"
            value={profile.name}
            onChange={handleProfileChange}
            required
          />

          <label>Phone Number</label>
          <input
            type="tel"
            name="phone"
            value={profile.phone}
            onChange={handleProfileChange}
            required
          />

          <label>Service Type</label>
          <select
            name="serviceType"
            value={profile.serviceType}
            onChange={handleProfileChange}
            required
          >
            <option value="">Select Service</option>
            <option value="Electrician">Electrician</option>
            <option value="Plumbing">Plumbing</option>
            <option value="AC Repair">AC Repair</option>
            <option value="Cleaning">Cleaning</option>
          </select>

          <label>Address</label>
          <textarea
            name="address"
            value={profile.address}
            onChange={handleProfileChange}
            placeholder="Enter your address"
            required
          />

          <label>Availability</label>
          <select
            name="availability"
            value={profile.availability}
            onChange={handleProfileChange}
          >
            <option value="Available">Available</option>
            <option value="Unavailable">Unavailable</option>
          </select>

          <button type="submit">
            Update Profile
          </button>

        </form>

        {profileMessage && <p>{profileMessage}</p>}
      </div>

      <h2>Customer Bookings</h2>

      {loading ? (
        <p>Loading customer bookings...</p>
      ) : bookings.length === 0 ? (
        <p>No customer bookings available.</p>
      ) : (
        <div className="dashboard-services">
          {bookings.map((booking) => (
            <div className="dashboard-card" key={booking._id}>
              <h3>{booking.service}</h3>

              <p>
                <strong>Customer:</strong>{' '}
                {booking.customer?.name || 'Customer'}
              </p>

              <p><strong>Address:</strong> {booking.address}</p>
              <p><strong>Date:</strong> {booking.date}</p>
              <p><strong>Time:</strong> {booking.time}</p>
              <p><strong>Status:</strong> {booking.status}</p>

              {booking.status === 'Pending' && (
                <>
                  <button
                    onClick={() => updateStatus(booking._id, 'Accepted')}
                  >
                    Accept
                  </button>

                  <button
                    onClick={() => updateStatus(booking._id, 'Rejected')}
                  >
                    Reject
                  </button>
                </>
              )}

              {booking.status === 'Accepted' && (
                <button
                  onClick={() => updateStatus(booking._id, 'Completed')}
                >
                  Mark as Completed
                </button>
              )}
            </div>
          ))}
        </div>
      )}

    </div>
  )
}

export default ProviderDashboard
