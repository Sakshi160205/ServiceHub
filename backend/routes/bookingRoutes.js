
const express = require('express')
const router = express.Router()

const Booking = require('../models/Booking')
const User = require('../models/User')
const authMiddleware = require('../middleware/authMiddleware')

// ==================================
// Create a New Booking (Customer)
// ==================================
router.post('/', authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== 'customer') {
      return res.status(403).json({
        message: 'Only customers can create bookings'
      })
    }

    const { service, address, date, time, description } = req.body

    if (!service || !address || !date || !time) {
      return res.status(400).json({
        message: 'Please provide all required fields'
      })
    }

    const booking = new Booking({
      customer: req.user.id,
      service,
      address,
      date,
      time,
      description
    })

    await booking.save()

    res.status(201).json({
      message: 'Booking created successfully',
      booking
    })

  } catch (error) {
    res.status(500).json({
      message: error.message
    })
  }
})

// ==================================
// Get Provider's Bookings
// ==================================
router.get('/provider', authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== 'provider') {
      return res.status(403).json({
        message: 'Only providers can access this route'
      })
    }

    const provider = await User.findById(req.user.id)

    if (!provider) {
      return res.status(404).json({
        message: 'Provider not found'
      })
    }

    let query

    if (provider.availability === 'Available') {
      query = {
        $or: [
          { provider: req.user.id },
          { provider: null, status: 'Pending' }
        ]
      }
    } else {
      query = {
        provider: req.user.id
      }
    }

    const bookings = await Booking.find(query)
      .populate('customer', 'name email')
      .populate('provider', 'name email')

    res.status(200).json(bookings)

  } catch (error) {
    res.status(500).json({
      message: error.message
    })
  }
})

// ==================================
// Get Customer's Own Bookings
// ==================================
router.get('/', authMiddleware, async (req, res) => {
  try {
    let bookings

    if (req.user.role === 'customer') {
      bookings = await Booking.find({
        customer: req.user.id
      })
    } else if (req.user.role === 'provider') {
      bookings = await Booking.find({
        provider: req.user.id
      })
    } else {
      return res.status(403).json({
        message: 'Access denied'
      })
    }

    await Booking.populate(bookings, [
      { path: 'customer', select: 'name email' },
      { path: 'provider', select: 'name email' }
    ])

    res.status(200).json(bookings)

  } catch (error) {
    res.status(500).json({
      message: error.message
    })
  }
})

// ==================================
// Update Booking Status
// ==================================
router.put('/:id/status', authMiddleware, async (req, res) => {
  try {
    const { status } = req.body

    const booking = await Booking.findById(req.params.id)

    if (!booking) {
      return res.status(404).json({
        message: 'Booking not found'
      })
    }

    // Customer can only cancel own pending booking
    if (req.user.role === 'customer') {
      if (booking.customer.toString() !== req.user.id) {
        return res.status(403).json({
          message: 'You cannot modify this booking'
        })
      }

      if (status !== 'Cancelled' || booking.status !== 'Pending') {
        return res.status(400).json({
          message: 'Customers can only cancel pending bookings'
        })
      }

      booking.status = 'Cancelled'
    }

    // Provider can manage bookings
    else if (req.user.role === 'provider') {

      const provider = await User.findById(req.user.id)

      if (!provider) {
        return res.status(404).json({
          message: 'Provider not found'
        })
      }

      if (
        booking.provider &&
        booking.provider.toString() !== req.user.id
      ) {
        return res.status(403).json({
          message: 'This booking belongs to another provider'
        })
      }

      // Check availability before accepting
      if (
        status === 'Accepted' &&
        provider.availability !== 'Available'
      ) {
        return res.status(403).json({
          message: 'You are unavailable. Update your availability before accepting bookings.'
        })
      }

      if (status === 'Accepted' && booking.status === 'Pending') {
        booking.provider = req.user.id
        booking.status = 'Accepted'
      } else if (
        status === 'Rejected' &&
        booking.status === 'Pending' &&
        (!booking.provider ||
          booking.provider.toString() === req.user.id)
      ) {
        booking.status = 'Rejected'
      } else if (
        status === 'Completed' &&
        booking.status === 'Accepted' &&
        booking.provider &&
        booking.provider.toString() === req.user.id
      ) {
        booking.status = 'Completed'
      } else {
        return res.status(400).json({
          message: 'Invalid status update'
        })
      }

    } else {
      return res.status(403).json({
        message: 'Access denied'
      })
    }

    await booking.save()

    res.status(200).json({
      message: 'Booking status updated successfully',
      booking
    })

  } catch (error) {
    res.status(500).json({
      message: error.message
    })
  }
})

module.exports = router
