const bcrypt = require('bcryptjs')
const Note = require('../models/note')
const User = require('../models/user')

const initialUsers = [
  {
    email: 'root@example.com',
    name: 'Root User',
    password: 'sekret',
  },
  {
    email: 'other@example.com',
    name: 'Other User',
    password: 'hunter2',
  },
]

const createUser = async ({
  email = initialUsers[0].email,
  name = initialUsers[0].name,
  password = initialUsers[0].password,
  verified = true,
} = {}) => {
  const passwordHash = await bcrypt.hash(password, 10)

  return User.create({
    email,
    name,
    passwordHash,
    verified,
    notes: [],
  })
}

const createNoteFor = async (user, noteFields = {}) => {
  const note = await Note.create({
    content: 'Test note',
    important: false,
    date: new Date(),
    user: user._id,
    ...noteFields,
  })

  user.notes = user.notes.concat(note._id)
  await user.save()

  return note
}

const loginAndGetToken = async (api, {
  email = initialUsers[0].email,
  password = initialUsers[0].password,
} = {}) => {
  const response = await api
    .post('/api/login')
    .send({ email, password })
    .expect(200)

  return response.body.token
}

const resetDatabase = async () => {
  await Note.deleteMany({})
  await User.deleteMany({})
}

const waitForDatabase = async (mongoose) => {
  if (mongoose.connection.readyState === 1) {
    return
  }

  await mongoose.connection.asPromise()
}

module.exports = {
  createNoteFor,
  createUser,
  initialUsers,
  loginAndGetToken,
  resetDatabase,
  waitForDatabase,
}
