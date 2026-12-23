
const express = require('express');
const router = express.Router();

const Service = require('../models/Service');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');

// GET active services (Public - Customer)
router.get('/active', async (req, res) => {
  try {
    const services = await Service.find({ isActive: true })
      .sort({ createdAt: -1 });

    res.status(200).json(services);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET all services (Admin only)
router.get('/', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const services = await Service.find().sort({ createdAt: -1 });
    res.status(200).json(services);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST add new service (Admin only)
router.post('/', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { name, description, price } = req.body;

    if (
      !name?.trim() ||
      !description?.trim() ||
      price === undefined ||
      price === null ||
      price === ''
    ) {
      return res.status(400).json({
        message: 'Please provide name, description and price'
      });
    }

    const service = await Service.create({
      name: name.trim(),
      description: description.trim(),
      price
    });

    res.status(201).json({
      message: 'Service added successfully',
      service
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        message: 'Service already exists'
      });
    }

    res.status(400).json({ message: error.message });
  }
});

// PUT update service (Admin only)
router.put('/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { name, description, price, isActive } = req.body;

    const service = await Service.findByIdAndUpdate(
      req.params.id,
      {
        name,
        description,
        price,
        isActive
      },
      {
        new: true,
        runValidators: true
      }
    );

    if (!service) {
      return res.status(404).json({
        message: 'Service not found'
      });
    }

    res.status(200).json({
      message: 'Service updated successfully',
      service
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        message: 'Service already exists'
      });
    }

    res.status(400).json({ message: error.message });
  }
});

// DELETE service (Admin only)
router.delete('/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const service = await Service.findByIdAndDelete(req.params.id);

    if (!service) {
      return res.status(404).json({
        message: 'Service not found'
      });
    }

    res.status(200).json({
      message: 'Service deleted successfully'
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
