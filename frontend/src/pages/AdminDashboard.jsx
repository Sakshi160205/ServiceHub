
import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import './Auth.css'

function AdminDashboard() {
  const navigate = useNavigate()

  const user = JSON.parse(localStorage.getItem('user') || 'null')
  const token = localStorage.getItem('token')

  const [stats, setStats] = useState(null)
  const [users, setUsers] = useState([])
  const [bookings, setBookings] = useState([])
  const [services, setServices] = useState([])

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  // Service form states
  const [serviceName, setServiceName] = useState('')
  const [serviceDescription, setServiceDescription] = useState('')
  const [servicePrice, setServicePrice] = useState('')
  const [editingServiceId, setEditingServiceId] = useState(null)

  // Fetch Admin Data
  useEffect(() => {
    if (!user?.id || !token || user.role !== 'admin') {
      navigate('/login')
      return
    }

    const fetchAdminData = async () => {
      try {
        const headers = {
          Authorization: `Bearer ${token}`
        }

        const [
          statsResponse,
          usersResponse,
          bookingsResponse,
          servicesResponse
        ] = await Promise.all([
          fetch('http://localhost:5000/api/admin/stats', { headers }),
          fetch('http://localhost:5000/api/admin/users', { headers }),
          fetch('http://localhost:5000/api/admin/bookings', { headers }),
          fetch('http://localhost:5000/api/services', { headers })
        ])

        const statsData = await statsResponse.json()
        const usersData = await usersResponse.json()
        const bookingsData = await bookingsResponse.json()
        const servicesData = await servicesResponse.json()

        if (!statsResponse.ok) {
          throw new Error(statsData.message || 'Failed to fetch statistics')
        }

        if (!usersResponse.ok) {
          throw new Error(usersData.message || 'Failed to fetch users')
        }

        if (!bookingsResponse.ok) {
          throw new Error(bookingsData.message || 'Failed to fetch bookings')
        }

        if (!servicesResponse.ok) {
          throw new Error(servicesData.message || 'Failed to fetch services')
        }

        setStats(statsData)
        setUsers(usersData)
        setBookings(bookingsData)
        setServices(servicesData)

      } catch (error) {
        setError(error.message)
      } finally {
        setLoading(false)
      }
    }

    fetchAdminData()
  }, [])

  // Delete User
  const handleDeleteUser = async (userId, userName) => {
    const confirmDelete = window.confirm(
      `Are you sure you want to delete ${userName}? Their bookings will also be deleted.`
    )

    if (!confirmDelete) return

    try {
      setMessage('')

      const response = await fetch(
        `http://localhost:5000/api/admin/users/${userId}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Failed to delete user')
      }

      const deletedUser = users.find(item => item._id === userId)

      const relatedBookings = bookings.filter(
        booking =>
          booking.customer?._id === userId ||
          booking.provider?._id === userId
      )

      setUsers(previousUsers =>
        previousUsers.filter(item => item._id !== userId)
      )

      setBookings(previousBookings =>
        previousBookings.filter(
          booking =>
            booking.customer?._id !== userId &&
            booking.provider?._id !== userId
        )
      )

      setStats(previousStats => ({
        ...previousStats,
        totalUsers: previousStats.totalUsers - 1,
        totalCustomers:
          previousStats.totalCustomers -
          (deletedUser?.role === 'customer' ? 1 : 0),
        totalProviders:
          previousStats.totalProviders -
          (deletedUser?.role === 'provider' ? 1 : 0),
        totalBookings:
          previousStats.totalBookings - relatedBookings.length
      }))

      setMessage(data.message)

    } catch (error) {
      setMessage(error.message)
    }
  }

  // Cancel Booking
  const handleCancelBooking = async (bookingId) => {
    const confirmCancel = window.confirm(
      'Are you sure you want to cancel this booking?'
    )

    if (!confirmCancel) return

    try {
      setMessage('')

      const response = await fetch(
        `http://localhost:5000/api/admin/bookings/${bookingId}/cancel`,
        {
          method: 'PUT',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Failed to cancel booking')
      }

      const oldBooking = bookings.find(
        item => item._id === bookingId
      )

      setBookings(previousBookings =>
        previousBookings.map(booking =>
          booking._id === bookingId
            ? { ...booking, status: 'Cancelled' }
            : booking
        )
      )

      if (oldBooking?.status === 'Pending') {
        setStats(previousStats => ({
          ...previousStats,
          pendingBookings: Math.max(
            0,
            previousStats.pendingBookings - 1
          )
        }))
      }

      setMessage(data.message)

    } catch (error) {
      setMessage(error.message)
    }
  }

  // Reset Service Form
  const resetServiceForm = () => {
    setServiceName('')
    setServiceDescription('')
    setServicePrice('')
    setEditingServiceId(null)
  }

  // Add or Update Service
  const handleServiceSubmit = async (event) => {
    event.preventDefault()

    try {
      setMessage('')

      const serviceData = {
        name: serviceName.trim(),
        description: serviceDescription.trim(),
        price: Number(servicePrice)
      }

      if (
        !serviceData.name ||
        !serviceData.description ||
        servicePrice === '' ||
        !Number.isFinite(serviceData.price) ||
        serviceData.price < 0
      ) {
        setMessage('Please enter valid service details.')
        return
      }

      const isEditing = Boolean(editingServiceId)

      const response = await fetch(
        isEditing
          ? `http://localhost:5000/api/services/${editingServiceId}`
          : 'http://localhost:5000/api/services',
        {
          method: isEditing ? 'PUT' : 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify(serviceData)
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Failed to save service')
      }

      if (isEditing) {
        setServices(previousServices =>
          previousServices.map(service =>
            service._id === editingServiceId
              ? data.service
              : service
          )
        )
      } else {
        setServices(previousServices => [
          data.service,
          ...previousServices
        ])
      }

      setMessage(data.message)
      resetServiceForm()

    } catch (error) {
      setMessage(error.message)
    }
  }

  // Edit Service
  const handleEditService = (service) => {
    setEditingServiceId(service._id)
    setServiceName(service.name)
    setServiceDescription(service.description)
    setServicePrice(String(service.price))

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    })
  }

  // Delete Service
  const handleDeleteService = async (serviceId, serviceName) => {
    const confirmDelete = window.confirm(
      `Are you sure you want to delete ${serviceName}?`
    )

    if (!confirmDelete) return

    try {
      setMessage('')

      const response = await fetch(
        `http://localhost:5000/api/services/${serviceId}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Failed to delete service')
      }

      setServices(previousServices =>
        previousServices.filter(
          service => service._id !== serviceId
        )
      )

      if (editingServiceId === serviceId) {
        resetServiceForm()
      }

      setMessage(data.message)

    } catch (error) {
      setMessage(error.message)
    }
  }

  // Toggle Service Status
  const handleToggleService = async (service) => {
    try {
      setMessage('')

      const response = await fetch(
        `http://localhost:5000/api/services/${service._id}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            name: service.name,
            description: service.description,
            price: service.price,
            isActive: !service.isActive
          })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Failed to update service status')
      }

      setServices(previousServices =>
        previousServices.map(item =>
          item._id === service._id
            ? data.service
            : item
        )
      )

      setMessage(data.message)

    } catch (error) {
      setMessage(error.message)
    }
  }

  return (
    <div className="dashboard-container">

      <div className="dashboard-header">
        <div>
          <h1>Welcome, {user?.name || 'Admin'}!</h1>
          <p>Manage your ServiceHub platform.</p>
        </div>

        <Link to="/">Back to Home</Link>
      </div>

      <h2>Admin Dashboard</h2>

      {loading ? (
        <p>Loading dashboard...</p>
      ) : error ? (
        <p>{error}</p>
      ) : (
        <>

          {/* Platform Statistics */}
          <h2>Platform Statistics</h2>

          <div className="dashboard-services">

            <div className="dashboard-card">
              <h3>Total Users</h3>
              <h2>{stats.totalUsers}</h2>
            </div>

            <div className="dashboard-card">
              <h3>Customers</h3>
              <h2>{stats.totalCustomers}</h2>
            </div>

            <div className="dashboard-card">
              <h3>Providers</h3>
              <h2>{stats.totalProviders}</h2>
            </div>

            <div className="dashboard-card">
              <h3>Total Bookings</h3>
              <h2>{stats.totalBookings}</h2>
            </div>

            <div className="dashboard-card">
              <h3>Pending Bookings</h3>
              <h2>{stats.pendingBookings}</h2>
            </div>

            <div className="dashboard-card">
              <h3>Completed Bookings</h3>
              <h2>{stats.completedBookings}</h2>
            </div>

          </div>

          {message && (
            <p style={{ color: '#15803d', margin: '15px 0' }}>
              {message}
            </p>
          )}

          {/* Manage Services */}
          <h2>Manage Services</h2>

          <div className="dashboard-card">

            <h3>
              {editingServiceId ? 'Edit Service' : 'Add New Service'}
            </h3>

            <form onSubmit={handleServiceSubmit}>

              <input
                type="text"
                placeholder="Service Name"
                value={serviceName}
                onChange={event => setServiceName(event.target.value)}
                required
              />

              <textarea
                placeholder="Service Description"
                value={serviceDescription}
                onChange={event =>
                  setServiceDescription(event.target.value)
                }
                required
              />

              <input
                type="number"
                placeholder="Service Price"
                value={servicePrice}
                onChange={event => setServicePrice(event.target.value)}
                min="0"
                step="0.01"
                required
              />

              <button type="submit">
                {editingServiceId ? 'Update Service' : 'Add Service'}
              </button>

              {editingServiceId && (
                <button
                  type="button"
                  onClick={resetServiceForm}
                  style={{ marginLeft: '10px' }}
                >
                  Cancel Edit
                </button>
              )}

            </form>

          </div>

          <div className="dashboard-services">

            {services.length === 0 ? (
              <p>No services available.</p>
            ) : (
              services.map(service => (

                <div className="dashboard-card" key={service._id}>

                  <h3>{service.name}</h3>

                  <p>{service.description}</p>

                  <p>
                    <strong>Price:</strong> ₹{service.price}
                  </p>

                  <p>
                    <strong>Status:</strong>{' '}
                    {service.isActive ? 'Active' : 'Inactive'}
                  </p>

                  <button
                    type="button"
                    onClick={() => handleEditService(service)}
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => handleToggleService(service)}
                    style={{ marginLeft: '8px' }}
                  >
                    {service.isActive ? 'Deactivate' : 'Activate'}
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      handleDeleteService(service._id, service.name)
                    }
                    style={{
                      marginLeft: '8px',
                      backgroundColor: '#dc2626',
                      color: 'white'
                    }}
                  >
                    Delete
                  </button>

                </div>

              ))
            )}

          </div>

          {/* All Users */}
          <h2>All Users</h2>

          <div className="dashboard-services">

            {users.map(item => (

              <div className="dashboard-card" key={item._id}>

                <h3>{item.name}</h3>

                <p><strong>Email:</strong> {item.email}</p>
                <p><strong>Phone:</strong> {item.phone}</p>
                <p><strong>Role:</strong> {item.role}</p>

                {item.role !== 'admin' && (
                  <button
                    type="button"
                    onClick={() =>
                      handleDeleteUser(item._id, item.name)
                    }
                    style={{
                      backgroundColor: '#dc2626',
                      color: 'white',
                      padding: '10px 16px',
                      border: 'none',
                      borderRadius: '6px',
                      cursor: 'pointer'
                    }}
                  >
                    Delete User
                  </button>
                )}

              </div>

            ))}

          </div>

          {/* All Bookings */}
          <h2>All Bookings</h2>

          <div className="dashboard-services">

            {bookings.map(booking => (

              <div className="dashboard-card" key={booking._id}>

                <h3>{booking.service}</h3>

                <p>
                  <strong>Customer:</strong>{' '}
                  {booking.customer?.name || 'N/A'}
                </p>

                <p>
                  <strong>Provider:</strong>{' '}
                  {booking.provider?.name || 'Not Assigned'}
                </p>

                <p><strong>Address:</strong> {booking.address}</p>
                <p><strong>Date:</strong> {booking.date}</p>
                <p><strong>Time:</strong> {booking.time}</p>
                <p><strong>Status:</strong> {booking.status}</p>

                {['Pending', 'Accepted'].includes(booking.status) && (
                  <button
                    type="button"
                    onClick={() =>
                      handleCancelBooking(booking._id)
                    }
                    style={{
                      backgroundColor: '#dc2626',
                      color: 'white',
                      padding: '10px 16px',
                      border: 'none',
                      borderRadius: '6px',
                      cursor: 'pointer'
                    }}
                  >
                    Cancel Booking
                  </button>
                )}

              </div>

            ))}

          </div>

        </>
      )}

    </div>
  )
}

export default AdminDashboard
