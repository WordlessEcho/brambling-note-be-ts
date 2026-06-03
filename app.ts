import express from 'express'
// require('express-async-errors')
import cors from 'cors'
import mongoose from 'mongoose'
import notesRouter from './controllers/notes'
import usersRouter from './controllers/users'
import loginRouter from './controllers/login'
import emailRouter from './controllers/email'
import testingRouter from './controllers/testing'
import middleware from './utils/middleware'
import config from './utils/config'
import logger from './utils/logger'

const app = express()

logger.info('connecting to', config.MONGODB_URI)

mongoose.connect(config.MONGODB_URI)
  .then(() => {
    logger.info('connected to MongoDB')
  })
  .catch((error) => {
    logger.error('error connecting to MongoDB:', error.message)
  })

app.use(cors())
app.use(express.static('build'))
app.use(express.json())
app.use(middleware.requestLogger)

app.use('/api/notes', notesRouter)
app.use('/api/users', usersRouter)
app.use('/api/login', loginRouter)
app.use('/api/email', emailRouter)

if (process.env.NODE_ENV === 'test') {
  app.use('/api/testing', testingRouter)
}

app.use(middleware.unknownEndpooint)
app.use(middleware.errorHandler)

export default app
