import dotenv from 'dotenv'

dotenv.config()

const PORT = process.env.PORT ?? '3001'

const MONGODB_URI = process.env.NODE_ENV === 'test'
  ? process.env.TEST_MONGODB_URI
  : process.env.MONGODB_URI

if (!MONGODB_URI) {
  throw new Error('MONGODB_URI must be set')
}

export default {
  MONGODB_URI,
  PORT
}
