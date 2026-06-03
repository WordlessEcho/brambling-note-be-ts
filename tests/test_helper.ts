import bcrypt from 'bcryptjs'
import mongoose from 'mongoose'
import supertest from 'supertest'
import Note, { Note as NoteFields } from '../models/note'
import User, { UserDocument } from '../models/user'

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

type InitialUser = typeof initialUsers[number]

type CreateUserOptions = Partial<InitialUser> & {
  verified?: boolean
}

const createUser = async ({
  email = initialUsers[0].email,
  name = initialUsers[0].name,
  password = initialUsers[0].password,
  verified = true,
}: CreateUserOptions = {}) => {
  const passwordHash = await bcrypt.hash(password, 10)

  return User.create({
    email,
    name,
    passwordHash,
    verified,
    notes: [],
  })
}

const createNoteFor = async (user: UserDocument, noteFields: Partial<NoteFields> = {}) => {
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

const loginAndGetToken = async (api: ReturnType<typeof supertest>, {
  email = initialUsers[0].email,
  password = initialUsers[0].password,
}: Partial<InitialUser> = {}) => {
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

const waitForDatabase = async (mongooseConnection: typeof mongoose) => {
  if (mongooseConnection.connection.readyState === 1) {
    return
  }

  await mongooseConnection.connection.asPromise()
}

export {
  createNoteFor,
  createUser,
  initialUsers,
  loginAndGetToken,
  resetDatabase,
  waitForDatabase,
}
