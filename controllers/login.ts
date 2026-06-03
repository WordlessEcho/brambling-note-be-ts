import bcrypt from 'bcryptjs'
import express from 'express'
import jwt from 'jsonwebtoken'
import User from '../models/user'

const loginRouter = express.Router()

loginRouter.post('/', async (request, response) => {
  const body = request.body

  const user = await User.findOne({ email: body.email })
  const passwordCorrect = user === null
    ? false
    : await bcrypt.compare(body.password, user.passwordHash as string)

  if (!(user && passwordCorrect)) {
    return response.status(401).json({
      error: 'invalid email or password'
    })
  }

  const userForToken = {
    email: user.email,
    id: user._id,
  }

  const token = jwt.sign(
    userForToken,
    process.env.SECRET as string,
    { expiresIn: '7d' }
  )

  const userJSON = user.toJSON()

  delete (userJSON as Record<string, unknown>).notes

  response
    .status(200)
    .send({ token, ...userJSON })
})

export default loginRouter
