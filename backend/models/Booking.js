
const mongoose = require('mongoose')

const bookingSchema = new mongoose.Schema(
  {
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },

    provider: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },

    service: {
      type: String,
      required: true
    },

    address: {
      type: String,
      required: true
    },

    date: {
      type: String,
      required: true
    },

    time: {
      type: String,
      required: true
    },

    description: {
      type: String,
      default: ''
    },

    status: {
      type: String,
      enum: ['Pending', 'Accepted', 'Rejected', 'Cancelled', 'Completed'],
      default: 'Pending'
    }
  },
  { timestamps: true }
)

module.exports = mongoose.model('Booking', bookingSchema)
