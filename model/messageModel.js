const mongoose = require('mongoose')

const messageSchema = new mongoose.Schema({
      user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
      },
      room: {
    type: String,
    required: true
  },
      content: {
        type: String
      }
   
}, {timestamps: true})

module.exports = mongoose.model('Message', messageSchema)