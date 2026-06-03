import mongoose, { HydratedDocument, InferSchemaType, Types } from 'mongoose'
import uniqueValidatorPackage from 'mongoose-unique-validator'

const uniqueValidator = uniqueValidatorPackage

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    unique: true
  },
  name: String,
  passwordHash: String,
  verified: Boolean,
  lastVerifyEmail: Date,
  notes: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Note'
    }
  ],
})

userSchema.set('toJSON', {
  transform: (_document, returnedObject) => {
    const userObject = returnedObject as Record<string, unknown> & { _id?: { toString: () => string } }
    userObject.id = userObject._id!.toString()
    delete userObject._id
    delete userObject.__v
    delete userObject.lastVerifyEmail
    // the passwordHash should not be revealed
    delete userObject.passwordHash
  }
})

userSchema.plugin(uniqueValidator)

const User = mongoose.model('User', userSchema)

type User = InferSchemaType<typeof userSchema> & {
  notes: Types.ObjectId[]
}
type UserDocument = HydratedDocument<User>

export type { User, UserDocument }
export default User
