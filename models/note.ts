import mongoose, { HydratedDocument, InferSchemaType } from 'mongoose'

const noteSchema = new mongoose.Schema({
  content: {
    type: String,
    // minlength: 5,
    required: true
  },
  date: {
    type: Date,
    required: true
  },
  important: Boolean,
  // https://stackoverflow.com/questions/38472125/delete-mongodb-document-at-specific-time
  // longer time to avoid network problem
  expireAt: {
    type: Date,
    expires: 15
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
})

noteSchema.set('toJSON', {
  transform: (_document, returnedObject) => {
    const noteObject = returnedObject as Record<string, unknown> & { _id?: { toString: () => string } }
    noteObject.id = noteObject._id!.toString()
    delete noteObject._id
    delete noteObject.__v
  }
})

type Note = InferSchemaType<typeof noteSchema>
type NoteDocument = HydratedDocument<Note>

export type { Note, NoteDocument }
export default mongoose.model<Note>('Note', noteSchema)
