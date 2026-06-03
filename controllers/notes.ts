import { Request } from 'express'
import express from 'express'
import jwt, { JwtPayload } from 'jsonwebtoken'
import Note from '../models/note'
import User from '../models/user'

const notesRouter = express.Router()

const verifyToken = (token: string | null) => jwt.verify(token ?? '', process.env.SECRET as string) as JwtPayload

notesRouter.get('/', async (request, response) => {
  const token = getTokenFrom(request)
  const decodedToken = verifyToken(token)
  if (!token || !decodedToken.id) {
    return response.status(401).json({ error: 'token missing or invalid' })
  }
  const user = await User.findById(decodedToken.id)

  const notes = await Note
    .find({}).populate('user', { email: 1, name: 1 })

  // response.json(notes)
  response.json(notes.filter(n => {
    const noteUser = n.user as unknown as { id: string }
    return noteUser.id === user!.id && !n.expireAt
  }))
})

notesRouter.get('/:id', async (request, response) => {
  const note = await Note.findById(request.params.id)
  const user = await User.findOne({ notes: request.params.id })
  const userForReturn = user!.toJSON() as Record<string, unknown>
  delete userForReturn.notes

  if (note) {
    response.json({
      ...note.toJSON(),
      user: userForReturn
    })
  } else {
    response.status(404).end()
  }
})

const getTokenFrom = (request: Request) => {
  const authorization = request.get('authorization')
  if (authorization && authorization.toLowerCase().startsWith('bearer ')) {
    return authorization.substring(7)
  }
  return null
}

notesRouter.post('/', async (request, response) => {
  const body = request.body
  const token = getTokenFrom(request)
  const decodedToken = verifyToken(token)
  if (!token || !decodedToken.id) {
    return response.status(401).json({ error: 'token missing or invalid' })
  }
  const user = await User.findById(decodedToken.id)

  const note = new Note({
    content: body.content,
    important: body.important || false,
    date: new Date(),
    user: user!._id
  })

  const savedNote = await note.save()
  user!.notes = user!.notes.concat(savedNote._id)
  await user!.save()

  const userForReturn = user!.toJSON() as Record<string, unknown>
  delete userForReturn.notes

  response.json({
    ...savedNote.toJSON(),
    user: userForReturn
  })
})


notesRouter.delete('/:id', async (request, response) => {
  const token = getTokenFrom(request)
  const decodedToken = verifyToken(token)
  if (!token || !decodedToken.id) {
    return response.status(401).json({ error: 'token missing or invalid' })
  }
  const user = await User.findById(decodedToken.id)

  if (user) {
    if (!user.notes.find(noteId => noteId.toString() === request.params.id)) {
      return response.status(401).json({ error: 'you cannot remove note that others created' })
    }
  } else {
    return response.status(401).json({ error: 'user does not existed' })
  }

  const note = await Note.findById(request.params.id)
  if (!note) {
    return response.status(404).json({ error: 'note not found' })
  }
  // https://stackoverflow.com/questions/4486926/delete-a-key-from-a-mongodb-document-using-mongoose#comment50381329_6938733
  note.expireAt = new Date()
  const savedNote = await note.save()

  response.json(savedNote)
})

notesRouter.get('/undo-delete/:id', async (request, response) => {
  const token = getTokenFrom(request)
  const decodedToken = verifyToken(token)
  if (!token || !decodedToken.id) {
    return response.status(401).json({ error: 'token missing or invalid' })
  }
  const user = await User.findById(decodedToken.id)

  if (user) {
    if (!user.notes.find(noteId => noteId.toString() === request.params.id)) {
      return response.status(401).json({ error: 'you cannot remove note that others created' })
    }
  } else {
    return response.status(401).json({ error: 'user does not existed' })
  }

  const note = await Note.findById(request.params.id)
  if (!note) {
    return response.status(404).json({ error: 'note not found' })
  }
  note.set('expireAt', undefined, { strict: false })
  const savedNote = await note.save()

  response.json(savedNote)
})

notesRouter.put('/:id', async (request, response, next) => {
  const body = request.body
  const token = getTokenFrom(request)
  const decodedToken = verifyToken(token)
  if (!token || !decodedToken.id) {
    return response.status(401).json({ error: 'token missing or invalid' })
  }
  const user = await User.findById(decodedToken.id)

  if (user) {
    if (!user.notes.find(noteId => noteId.toString() === request.params.id)) {
      return response.status(401).json({ error: 'you cannot edit note that others created' })
    }
  } else {
    return response.status(401).json({ error: 'user does not existed' })
  }

  const note = {
    content: body.content,
    important: body.important,
  }

  // Note.findByIdAndUpdate(request.params.id, note, { new: true })
  //   .then(updatedNote => {
  //     response.json(updatedNote)
  //   })
  //   .catch(error => next(error))

  const userForReturn = user.toJSON() as Record<string, unknown>
  delete userForReturn.notes

  try {
    const returnedNote = await Note.findByIdAndUpdate(request.params.id, note, { new: true })
    if (returnedNote !== null) {
      return response.json({
        ...returnedNote.toJSON(),
        user: userForReturn
      })
    } else {
      return response.status(404).json({ error: `note (${request.params.id}) does not exist.` })
    }
  } catch (e: unknown) {
    const error = e as Error
    response.status(400).json({ error: error.message })
    next(e)
  }
})

export default notesRouter
