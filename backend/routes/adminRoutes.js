
const express = require('express')
const router = express.Router()

const User = require('../models/User')
const Booking = require('../models/Booking')

const authMiddleware = require('../middleware/authMiddleware')
const adminMiddleware = require('../middleware/adminMiddleware')

// Get Dashboard Statistics
router.get('/stats', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const totalUsers = await User.countDocuments()
    const totalCustomers = await User.countDocuments({ role: 'customer' })
    const totalProviders = await User.countDocuments({ role: 'provider' })
    const totalBookings = await Booking.countDocuments()
    const pendingBookings = await Booking.countDocuments({ status: 'Pending' })
    const completedBookings = await Booking.countDocuments({ status: 'Completed' })

    res.status(200).json({
      totalUsers,
      totalCustomers,
      totalProviders,
      totalBookings,
      pendingBookings,
      completedBookings
    })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

// Get All Users
router.get('/users', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const users = await User.find()
      .select('-password')
      .sort({ createdAt: -1 })

    res.status(200).json(users)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

// Delete User
router.delete('/users/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.params.id)

    if (!user) {
      return res.status(404).json({ message: 'User not found' })
    }

    if (user.role === 'admin') {
      return res.status(403).json({
        message: 'Admin accounts cannot be deleted'
      })
    }

    await Booking.deleteMany({
      $or: [
        { customer: user._id },
        { provider: user._id }
      ]
    })

    await User.findByIdAndDelete(user._id)

    res.status(200).json({
      message: 'User deleted successfully'
    })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

// Get All Bookings
router.get('/bookings', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate('customer', 'name email')
      .populate('provider', 'name email')
      .sort({ createdAt: -1 })

    res.status(200).json(bookings)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

// Admin Cancel Booking
router.put('/bookings/:id/cancel', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)

    if (!booking) {
      return res.status(404).json({
        message: 'Booking not found'
      })
    }

    if (['Cancelled', 'Completed', 'Rejected'].includes(booking.status)) {
      return res.status(400).json({
        message: 'This booking cannot be cancelled'
      })
    }

    booking.status = 'Cancelled'
    await booking.save()

    res.status(200).json({
      message: 'Booking cancelled successfully',
      booking
    })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

module.exports = router
