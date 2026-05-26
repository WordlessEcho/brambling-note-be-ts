const mongoose = require('mongoose')
const uniqueValidatorPackage = require('mongoose-unique-validator')
const uniqueValidator = uniqueValidatorPackage.default || uniqueValidatorPackage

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
  transform: (document, returnedObject) => {
    returnedObject.id = returnedObject._id.toString()
    delete returnedObject._id
    delete returnedObject.__v
    delete returnedObject.lastVerifyEmail
    // the passwordHash should not be revealed
    delete returnedObject.passwordHash
  }
})

userSchema.plugin(uniqueValidator)

const User = mongoose.model('User', userSchema)

module.exports = User
