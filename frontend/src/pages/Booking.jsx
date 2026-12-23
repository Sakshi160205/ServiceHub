
import { useState, useEffect } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import './Auth.css'

function Booking() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()

  const selectedService = searchParams.get('service') || ''

  const [services, setServices] = useState([])
  const [servicesLoading, setServicesLoading] = useState(true)
  const [servicesError, setServicesError] = useState('')

  const [formData, setFormData] = useState({
    service: selectedService,
    address: '',
    date: '',
    time: '',
    description: ''
  })

  const [loading, setLoading] = useState(false)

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

        // Clear selected service if it is no longer active
        if (
          selectedService &&
          !data.some((service) => service.name === selectedService)
        ) {
          setFormData((prev) => ({
            ...prev,
            service: ''
          }))
        }
      } catch (error) {
        setServicesError(error.message)
      } finally {
        setServicesLoading(false)
      }
    }

    fetchServices()
  }, [selectedService])

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    const user = JSON.parse(localStorage.getItem('user') || 'null')
    const token = localStorage.getItem('token')

    if (!user?.id || !token || user.role !== 'customer') {
      alert('Please login as a customer before booking.')
      navigate('/login')
      return
    }

    if (!services.some((service) => service.name === formData.service)) {
      alert('Please select an available service.')
      return
    }

    setLoading(true)

    try {
      const response = await fetch('http://localhost:5000/api/bookings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Booking failed')
      }

      alert('Booking submitted successfully!')
      navigate('/dashboard')

    } catch (error) {
      alert(error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2>Book a Service</h2>
        <p>Enter your details to schedule a service.</p>

        {servicesLoading ? (
          <p>Loading available services...</p>
        ) : servicesError ? (
          <p>{servicesError}</p>
        ) : services.length === 0 ? (
          <p>No services are currently available.</p>
        ) : (
          <form onSubmit={handleSubmit}>
            <label>Select Service</label>

            <select
              name="service"
              value={formData.service}
              onChange={handleChange}
              required
            >
              <option value="">Select Service</option>

              {services.map((service) => (
                <option key={service._id} value={service.name}>
                  {service.name} - ₹{service.price}
                </option>
              ))}
            </select>

            <label>Service Address</label>
            <textarea
              name="address"
              placeholder="Enter your full address"
              value={formData.address}
              onChange={handleChange}
              required
            />

            <label>Booking Date</label>
            <input
              type="date"
              name="date"
              min={new Date().toISOString().split('T')[0]}
              value={formData.date}
              onChange={handleChange}
              required
            />

            <label>Preferred Time</label>
            <input
              type="time"
              name="time"
              value={formData.time}
              onChange={handleChange}
              required
            />

            <label>Additional Details</label>
            <textarea
              name="description"
              placeholder="Describe the problem (optional)"
              value={formData.description}
              onChange={handleChange}
            />

            <button type="submit" disabled={loading}>
              {loading ? 'Booking...' : 'Confirm Booking'}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}

export default Booking
