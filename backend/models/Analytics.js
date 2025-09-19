const mongoose = require('mongoose');

const analyticsSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  action: {
    type: String,
    enum: ['encrypt', 'decrypt', 'view_gallery', 'batch_encrypt'],
    required: true
  },
  metadata: {
    algorithm: String,
    encryptionStrength: String,
    imageSize: Number,
    textLength: Number,
    uniqueId: String,
    success: Boolean,
    errorMessage: String
  },
  timestamp: {
    type: Date,
    default: Date.now
  },
  ipAddress: String,
  userAgent: String
}, {
  timestamps: true
});

// Index for efficient queries
analyticsSchema.index({ userId: 1, timestamp: -1 });
analyticsSchema.index({ action: 1, timestamp: -1 });

module.exports = mongoose.model('Analytics', analyticsSchema);
