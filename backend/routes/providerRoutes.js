
const express = require('express');
const router = express.Router();

const User = require('../models/User');
const authMiddleware = require('../middleware/authMiddleware');

// Get Provider Profile
router.get('/profile', authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== 'provider') {
      return res.status(403).json({
        message: 'Access denied. Providers only.'
      });
    }

    const provider = await User.findById(req.user.id).select('-password');

    if (!provider) {
      return res.status(404).json({
        message: 'Provider not found'
      });
    }

    res.status(200).json(provider);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update Provider Profile
router.put('/profile', authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== 'provider') {
      return res.status(403).json({
        message: 'Access denied. Providers only.'
      });
    }

    const { name, phone, serviceType, address, availability } = req.body;

    if (availability && !['Available', 'Unavailable'].includes(availability)) {
      return res.status(400).json({
        message: 'Invalid availability status'
      });
    }

    const provider = await User.findByIdAndUpdate(
      req.user.id,
      {
        name,
        phone,
        serviceType,
        address,
        availability
      },
      {
        new: true,
        runValidators: true
      }
    ).select('-password');

    if (!provider) {
      return res.status(404).json({
        message: 'Provider not found'
      });
    }

    res.status(200).json({
      message: 'Profile updated successfully',
      provider
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
