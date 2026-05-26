const emailRouter = require('express').Router()
const jwt = require('jsonwebtoken')
const User = require('../models/user')
const transporter = require('../utils/transporter')
const { getRegisterMessage } = require('../utils/email_message')

emailRouter.get('/verify/:token', async (request, response) => {
  const token = request.params.token
  const decodedToken = jwt.verify(token, process.env.SECRET)

  if (!token || !decodedToken.id) {
    return response.status(401).json({ error: 'token missing or invalid' })
  }

  const user = await User.findById(decodedToken.id)
  user.verified = true
  const savedUser = await user.save()

  return response.json(savedUser)
})

emailRouter.get('/:email/resend', async (request, response) => {
  const email = request.params.email
  const user = await User.findOne({ email })

  if (!user) {
    return response.status(404).json({ error: 'user not found' })
  }

  const expireDate = new Date(new Date().setDate(user.lastVerifyEmail.getDate() + 0.5))

  if (Date.now() < expireDate) {
    return response.status(400).json({ error: `you can request new email again after ${expireDate}` })
  }

  const userForToken = {
    email: user.email,
    lastVerifyEmail: user.lastVerifyEmail,
    id: user._id,
  }

  const token = jwt.sign(userForToken, process.env.SECRET, { expiresIn: '1d' })

  transporter.sendMail(getRegisterMessage(email, user.name, token))

  response.json({ message: 'email is sent' })
})

module.exports = emailRouter
