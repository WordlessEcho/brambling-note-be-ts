const mongoose = require('mongoose')
const supertest = require('supertest')
require('dotenv').config()

if (!process.env.TEST_MONGODB_URI) {
  throw new Error('TEST_MONGODB_URI must be set before running API tests')
}

const app = require('../app')
const Note = require('../models/note')
const User = require('../models/user')
const {
  createNoteFor,
  createUser,
  initialUsers,
  loginAndGetToken,
  resetDatabase,
  waitForDatabase,
} = require('./test_helper')

const api = supertest(app)

beforeAll(async () => {
  await waitForDatabase(mongoose)
})

beforeEach(async () => {
  await resetDatabase()
})

afterAll(async () => {
  await mongoose.connection.close()
})

describe('login API', () => {
  beforeEach(async () => {
    await createUser()
  })

  test('returns a token and public user data with valid credentials', async () => {
    const response = await api
      .post('/api/login')
      .send({
        email: initialUsers[0].email,
        password: initialUsers[0].password,
      })
      .expect(200)
      .expect('Content-Type', /application\/json/)

    expect(response.body.token).toEqual(expect.any(String))
    expect(response.body.email).toBe(initialUsers[0].email)
    expect(response.body.passwordHash).toBeUndefined()
    expect(response.body.notes).toBeUndefined()
  })

  test('rejects invalid credentials', async () => {
    const response = await api
      .post('/api/login')
      .send({
        email: initialUsers[0].email,
        password: 'wrong-password',
      })
      .expect(401)

    expect(response.body.error).toBe('invalid email or password')
  })
})

describe('users API', () => {
  test('reports whether a user is verified', async () => {
    await createUser({ verified: true })

    const response = await api
      .get(`/api/users/${initialUsers[0].email}/is-verified`)
      .expect(200)

    expect(response.body).toEqual({ verified: true })
  })

  test('changes a password when the current password is correct', async () => {
    await createUser()

    await api
      .put('/api/users/password')
      .send({
        email: initialUsers[0].email,
        password: initialUsers[0].password,
        newPassword: 'new-sekret',
      })
      .expect(200)

    await api
      .post('/api/login')
      .send({
        email: initialUsers[0].email,
        password: 'new-sekret',
      })
      .expect(200)
  })
})

describe('notes API', () => {
  test('lists only the authenticated user notes that are not deleted', async () => {
    const root = await createUser()
    const other = await createUser(initialUsers[1])
    await createNoteFor(root, { content: 'Visible root note' })
    await createNoteFor(root, { content: 'Deleted root note', expireAt: new Date() })
    await createNoteFor(other, { content: 'Other user note' })
    const token = await loginAndGetToken(api)

    const response = await api
      .get('/api/notes')
      .set('Authorization', `Bearer ${token}`)
      .expect(200)
      .expect('Content-Type', /application\/json/)

    expect(response.body).toHaveLength(1)
    expect(response.body[0].content).toBe('Visible root note')
  })

  test('creates a note for the authenticated user', async () => {
    const root = await createUser()
    const token = await loginAndGetToken(api)

    const response = await api
      .post('/api/notes')
      .set('Authorization', `Bearer ${token}`)
      .send({
        content: 'Write Vitest coverage',
        important: true,
      })
      .expect(200)
      .expect('Content-Type', /application\/json/)

    expect(response.body.content).toBe('Write Vitest coverage')
    expect(response.body.important).toBe(true)
    expect(response.body.user.email).toBe(root.email)

    const notes = await Note.find({})
    const savedUser = await User.findById(root._id)
    expect(notes).toHaveLength(1)
    expect(savedUser.notes.map(note => note.toString())).toContain(response.body.id)
  })

  test('requires a valid token when creating a note', async () => {
    const response = await api
      .post('/api/notes')
      .send({ content: 'No token note' })
      .expect(401)

    expect(response.body.error).toBe('invalid token')
  })

  test('updates a note owned by the authenticated user', async () => {
    const root = await createUser()
    const note = await createNoteFor(root, { content: 'Original note' })
    const token = await loginAndGetToken(api)

    const response = await api
      .put(`/api/notes/${note._id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        content: 'Updated note',
        important: true,
      })
      .expect(200)

    expect(response.body.content).toBe('Updated note')
    expect(response.body.important).toBe(true)
    expect(response.body.user.email).toBe(root.email)
  })

  test('does not allow editing another user note', async () => {
    await createUser()
    const other = await createUser(initialUsers[1])
    const otherNote = await createNoteFor(other, { content: 'Other note' })
    const token = await loginAndGetToken(api)

    const response = await api
      .put(`/api/notes/${otherNote._id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        content: 'Attempted update',
        important: true,
      })
      .expect(401)

    expect(response.body.error).toBe('you cannot edit note that others created')
  })

  test('marks an owned note as deleted', async () => {
    const root = await createUser()
    const note = await createNoteFor(root, { content: 'Delete me' })
    const token = await loginAndGetToken(api)

    const response = await api
      .delete(`/api/notes/${note._id}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(200)

    expect(response.body.expireAt).toEqual(expect.any(String))

    const deletedNote = await Note.findById(note._id)
    expect(deletedNote.expireAt).toEqual(expect.any(Date))
  })

  test('does not allow deleting another user note', async () => {
    await createUser()
    const other = await createUser(initialUsers[1])
    const otherNote = await createNoteFor(other, { content: 'Other note' })
    const token = await loginAndGetToken(api)

    const response = await api
      .delete(`/api/notes/${otherNote._id}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(401)

    expect(response.body.error).toBe('you cannot remove note that others created')
  })
})
