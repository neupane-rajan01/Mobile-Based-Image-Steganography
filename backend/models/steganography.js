const mongoose = require('mongoose');

const steganographySchema = new mongoose.Schema({
  uniqueId: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  originalImageName: {
    type: String,
    required: true
  },
  encryptedImagePath: {
    type: String,
    required: true
  },
  encryptedText: {
    type: String,
    required: true
  },
  passwordHash: {
    type: String,
    required: true
  },
  algorithm: {
    type: String,
    enum: ['AES', 'DES', 'RSA'],
    default: 'AES'
  },
  encryptionStrength: {
    type: String,
    enum: ['128', '256'],
    default: '256'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Steganography', steganographySchema);

