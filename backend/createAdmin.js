
require('dotenv').config()
const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')
const User = require('./models/User')

const createAdmin = async () => {
  try {
    await mongoose.connect('mongodb://127.0.0.1:27017/servicehub')

    const adminEmail = 'admin@servicehub.com'
    const adminPassword = 'Admin@12345'

    const existingAdmin = await User.findOne({
      email: adminEmail
    })

    if (existingAdmin) {
      console.log('Admin account already exists!')
      return
    }

    const hashedPassword = await bcrypt.hash(adminPassword, 12)

    await User.create({
      name: 'ServiceHub Admin',
      email: adminEmail,
      password: hashedPassword,
      phone: '9999999999',
      role: 'admin'
    })

    console.log('Admin account created successfully!')
    console.log('Email:', adminEmail)
    console.log('Password:', adminPassword)

  } catch (error) {
    console.error('Admin creation failed:', error.message)
  } finally {
    await mongoose.disconnect()
  }
}

createAdmin()
