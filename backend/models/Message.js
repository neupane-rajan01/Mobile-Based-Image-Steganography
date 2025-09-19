const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  uniqueId: {
    type: String,
    required: true
  },
  senderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  recipientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  senderEmail: {
    type: String,
    required: true
  },
  recipientEmail: {
    type: String,
    required: true
  },
  senderName: {
    type: String,
    required: true
  },
  recipientName: {
    type: String,
    required: true
  },
  isRead: {
    type: Boolean,
    default: false
  },
  isDecrypted: {
    type: Boolean,
    default: false
  },
  decryptedAt: {
    type: Date
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Index for efficient queries
messageSchema.index({ recipientId: 1, createdAt: -1 });
messageSchema.index({ senderId: 1, createdAt: -1 });
messageSchema.index({ uniqueId: 1 });

module.exports = mongoose.model('Message', messageSchema);
