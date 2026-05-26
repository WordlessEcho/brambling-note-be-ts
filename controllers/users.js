const bcrypt = require('bcryptjs')
const usersRouter = require('express').Router()
const User = require('../models/user')
const jwt = require('jsonwebtoken')
const transporter = require('../utils/transporter')
const { getRegisterMessage } = require('../utils/email_message')

usersRouter.post('/', async (request, response) => {
  const body = request.body
  const existedUser = await User.findOne({ email: body.email })

  if (existedUser) {
    if (existedUser.verified) {
      return response.status(400).send({ error: 'User already exists' })
    } else {
      return response.status(400).send({ error: 'User already exists, but has not been verified' })
    }
  }

  const saltRounds = 10
  const passwordHash = await bcrypt.hash(body.password, saltRounds)

  const user = new User({
    email: body.email,
    name: body.name,
    verified: false,
    lastVerifyEmail: Date.now(),
    passwordHash
  })

  const savedUser = await user.save()

  const userForToken = {
    email: savedUser.email,
    id: savedUser._id,
  }

  const token = jwt.sign(userForToken, process.env.SECRET, { expiresIn: '1d' })

  try {
    transporter.sendMail(getRegisterMessage(body.email, body.name, token))
  } catch (error) {
    if (error.message.includes('SPAM')) {
      console.log(error)
    } else {
      throw error
    }
  }

  const userForReturned = savedUser.toJSON()
  delete userForReturned.notes

  response.json(userForReturned)
})

usersRouter.put('/password', async (request, response) => {
  const body = request.body

  const user = await User.findOne({ email: body.email })
  const passwordCorrect = user === null
    ? false
    : await bcrypt.compare(body.password, user.passwordHash)

  if (!(user && passwordCorrect)) {
    return response.status(401).json({
      error: 'invalid email or password'
    })
  }

  const saltRounds = 10
  const passwordHash = await bcrypt.hash(body.newPassword, saltRounds)

  user.passwordHash = passwordHash

  const savedUser = await user.save()

  const userForReturned = savedUser.toJSON()
  delete userForReturned.notes

  response.json(userForReturned)
})

usersRouter.get('/:email/is-verified', async (request, response) => {
  const email = request.params.email
  const user = await User.findOne({ email })

  if (user) {
    response.json({ verified: user.verified })
  } else {
    response.status(404).json({ error: 'user not found' })
  }
})

module.exports = usersRouter
