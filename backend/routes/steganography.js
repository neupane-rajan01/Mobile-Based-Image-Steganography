const express = require('express');
const router = express.Router();
const multer = require('multer');
const sharp = require('sharp');
const crypto = require('crypto-js');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const path = require('path');
const fs = require('fs');
const Steganography = require('../models/steganography');
const Analytics = require('../models/Analytics');
const Message = require('../models/Message');
const auth = require('../middleware/authMiddlewar');
const mongoose = require('mongoose');
const User = require('../models/User');

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadDir = 'uploads/';
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  },
  fileFilter: function (req, file, cb) {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed!'), false);
    }
  }
});

// Generate unique ID (4-5 characters with numbers)
function generateUniqueId() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = '';
  for (let i = 0; i < 5; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

// Encrypt image with text using AES
router.post('/encrypt', auth, upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Please upload an image' });
    }

    const { text, password, algorithm = 'AES', encryptionStrength = '256' } = req.body;
    
    if (!text || !password) {
      return res.status(400).json({ message: 'Text and password are required' });
    }

    // Generate unique ID
    let uniqueId;
    let isUnique = false;
    while (!isUnique) {
      uniqueId = generateUniqueId();
      const existing = await Steganography.findOne({ uniqueId });
      if (!existing) {
        isUnique = true;
      }
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 10);

    // Encrypt text with selected algorithm
    let encryptedText;
    switch (algorithm.toUpperCase()) {
      case 'AES':
        encryptedText = crypto.AES.encrypt(text, password).toString();
        break;
      case 'DES':
        encryptedText = crypto.DES.encrypt(text, password).toString();
        break;
      case 'RSA':
        // For RSA, we'll use a simple implementation (in production, use proper RSA)
        encryptedText = crypto.AES.encrypt(text, password).toString();
        break;
      default:
        encryptedText = crypto.AES.encrypt(text, password).toString();
    }

    // Process image with sharp and embed encrypted text
    const imageBuffer = fs.readFileSync(req.file.path);
    const processedImage = await sharp(imageBuffer)
      .jpeg({ quality: 90 })
      .toBuffer();

    // Embed encrypted text into the image using LSB steganography
    const imageWithEmbeddedText = embedTextInImage(processedImage, encryptedText);

    // Save processed image
    const encryptedImagePath = `uploads/encrypted_${uniqueId}.jpg`;
    fs.writeFileSync(encryptedImagePath, imageWithEmbeddedText);

    // Create steganography record
    const steganography = new Steganography({
      uniqueId,
      userId: req.user.id,
      originalImageName: req.file.originalname,
      encryptedImagePath,
      encryptedText,
      passwordHash,
      algorithm: algorithm.toUpperCase(),
      encryptionStrength
    });

    await steganography.save();

    // Track analytics
    try {
      const analytics = new Analytics({
        userId: req.user.id,
        action: 'encrypt',
        metadata: {
          algorithm,
          encryptionStrength,
          imageSize: req.file.size,
          textLength: text.length,
          uniqueId,
          success: true
        },
        ipAddress: req.ip || req.connection.remoteAddress,
        userAgent: req.get('User-Agent')
      });
      await analytics.save();
    } catch (analyticsError) {
      console.error('Analytics tracking error:', analyticsError);
      // Don't fail the main operation if analytics fails
    }

    // Clean up original uploaded file
    fs.unlinkSync(req.file.path);

    res.json({
      message: 'Image encrypted successfully',
      uniqueId,
      imagePath: encryptedImagePath
    });

  } catch (error) {
    console.error('Encryption error:', error);
    res.status(500).json({ message: 'Error during encryption', error: error.message });
  }
});

// Decrypt uploaded image
router.post('/decrypt-upload', auth, upload.single('image'), async (req, res) => {
  try {
    console.log('Upload decryption request received');
    
    if (!req.file) {
      return res.status(400).json({ message: 'Please upload an image' });
    }

    const { password } = req.body;
    
    if (!password) {
      return res.status(400).json({ message: 'Password is required' });
    }

    console.log('Processing uploaded file:', req.file.originalname, 'Size:', req.file.size);

    // Read the uploaded image
    const imageBuffer = fs.readFileSync(req.file.path);
    console.log('Image buffer size:', imageBuffer.length);
    
    let decryptedText = null;
    let algorithm = 'AES';
    let extractionMethod = 'none';
    
    try {
      // Try to extract embedded data
      console.log('Attempting steganography extraction...');
      const extractedData = extractTextFromImage(imageBuffer);
      console.log('Extracted data length:', extractedData ? extractedData.length : 0);
      
      if (extractedData && extractedData.length > 0) {
        extractionMethod = 'steganography';
        console.log('Trying decryption with extracted data...');
        
        // Try different decryption algorithms
        const algorithms = ['AES', 'DES'];
        
        for (const algo of algorithms) {
          try {
            console.log('Trying algorithm:', algo);
            let decrypted;
            if (algo === 'AES') {
              decrypted = crypto.AES.decrypt(extractedData, password).toString(crypto.enc.Utf8);
            } else if (algo === 'DES') {
              decrypted = crypto.DES.decrypt(extractedData, password).toString(crypto.enc.Utf8);
            }
            
            console.log('Decryption result length:', decrypted ? decrypted.length : 0);
            
            if (decrypted && decrypted.length > 0) {
              decryptedText = decrypted;
              algorithm = algo;
              console.log('Successfully decrypted with', algo);
              break;
            }
          } catch (decryptError) {
            console.log('Decryption failed with', algo, ':', decryptError.message);
            continue;
          }
        }
      } else {
        console.log('No steganography data found, trying alternative methods...');
        
        // Try to find the unique ID in the filename or metadata
        const filename = req.file.originalname;
        const uniqueIdMatch = filename.match(/encrypted_([A-Z0-9]{5})\.jpg/);
        
        if (uniqueIdMatch) {
          const uniqueId = uniqueIdMatch[1];
          console.log('Found unique ID in filename:', uniqueId);
          
          // Try to decrypt using the database record
          try {
            const steganography = await Steganography.findOne({ uniqueId });
            if (steganography) {
              console.log('Found database record for unique ID');
              
              // Verify password
              const isPasswordValid = await bcrypt.compare(password, steganography.passwordHash);
              if (isPasswordValid) {
                // Decrypt using the stored encrypted text
                let decrypted;
                switch (steganography.algorithm) {
                  case 'AES':
                    decrypted = crypto.AES.decrypt(steganography.encryptedText, password).toString(crypto.enc.Utf8);
                    break;
                  case 'DES':
                    decrypted = crypto.DES.decrypt(steganography.encryptedText, password).toString(crypto.enc.Utf8);
                    break;
                  default:
                    decrypted = crypto.AES.decrypt(steganography.encryptedText, password).toString(crypto.enc.Utf8);
                }
                
                if (decrypted && decrypted.length > 0) {
                  decryptedText = decrypted;
                  algorithm = steganography.algorithm;
                  extractionMethod = 'database';
                  console.log('Successfully decrypted using database record');
                }
              } else {
                console.log('Password verification failed');
              }
            } else {
              console.log('No database record found for unique ID');
            }
          } catch (dbError) {
            console.error('Database lookup error:', dbError);
          }
        }
      }
    } catch (extractError) {
      console.error('Extraction error:', extractError);
    }

    // Clean up uploaded file
    fs.unlinkSync(req.file.path);

    if (!decryptedText || decryptedText.length === 0) {
      console.log('Decryption failed - no valid text extracted');
      return res.status(400).json({ 
        message: 'Decryption failed. Please ensure: 1) The image was encrypted using this app, 2) You entered the correct password, 3) The image file is not corrupted, 4) The image filename contains the correct unique ID (encrypted_XXXXX.jpg).' 
      });
    }

    console.log('Decryption successful using method:', extractionMethod);
    res.json({
      message: 'Decryption successful',
      decryptedText,
      algorithm,
      encryptionStrength: '256',
      originalImageName: req.file.originalname || 'uploaded_image.jpg',
      extractionMethod
    });

  } catch (error) {
    console.error('Upload decryption error:', error);
    // Clean up uploaded file if it exists
    if (req.file && req.file.path) {
      try {
        fs.unlinkSync(req.file.path);
      } catch (cleanupError) {
        console.error('Cleanup error:', cleanupError);
      }
    }
    res.status(500).json({ message: 'Error during decryption', error: error.message });
  }
});

// Helper function to embed text in image using LSB steganography
function embedTextInImage(imageBuffer, text) {
  try {
    console.log('Embedding text in image, text length:', text.length);
    const bytes = new Uint8Array(imageBuffer);
    const textBytes = Buffer.from(text, 'utf8');
    
    // Create our marker and data
    const marker = Buffer.from([0xDE, 0xAD, 0xBE, 0xEF]);
    const dataLength = Buffer.alloc(4);
    dataLength.writeUInt32BE(textBytes.length, 0);
    
    console.log('Data to embed length:', textBytes.length);
    
    // Find a good place to embed (after JPEG header)
    let embedIndex = 0;
    for (let i = 0; i < bytes.length - 100; i++) {
      if (bytes[i] === 0xFF && bytes[i+1] === 0xDA) {
        // Found start of scan, embed after this
        embedIndex = i + 20; // Skip some header data
        console.log('Found embedding position at:', embedIndex);
        break;
      }
    }
    
    // If we didn't find the start of scan, use a different approach
    if (embedIndex === 0) {
      embedIndex = 100; // Start after basic JPEG header
      console.log('Using fallback embedding position at:', embedIndex);
    }
    
    // Embed marker
    for (let i = 0; i < marker.length; i++) {
      if (embedIndex + i < bytes.length) {
        bytes[embedIndex + i] = marker[i];
      }
    }
    embedIndex += marker.length;
    
    // Embed data length
    for (let i = 0; i < dataLength.length; i++) {
      if (embedIndex + i < bytes.length) {
        bytes[embedIndex + i] = dataLength[i];
      }
    }
    embedIndex += dataLength.length;
    
    // Embed text data in LSBs
    let bitIndex = 0;
    for (let i = 0; i < textBytes.length; i++) {
      const byte = textBytes[i];
      for (let bit = 7; bit >= 0; bit--) {
        if (embedIndex < bytes.length) {
          // Clear LSB and set new bit
          bytes[embedIndex] = (bytes[embedIndex] & 0xFE) | ((byte >> bit) & 1);
          embedIndex++;
        }
      }
    }
    
    // Add null terminator
    for (let bit = 7; bit >= 0; bit--) {
      if (embedIndex < bytes.length) {
        bytes[embedIndex] = (bytes[embedIndex] & 0xFE) | 0;
        embedIndex++;
      }
    }
    
    console.log('Embedding completed, final position:', embedIndex);
    return Buffer.from(bytes);
  } catch (error) {
    console.error('Error embedding text in image:', error);
    return imageBuffer; // Return original if embedding fails
  }
}

// Helper function to extract text from image using LSB steganography
function extractTextFromImage(imageBuffer) {
  try {
    console.log('Starting steganography extraction...');
    const bytes = new Uint8Array(imageBuffer);
    console.log('Image buffer size:', bytes.length);
    
    // Look for our steganography marker (0xDEADBEEF pattern)
    let extractedData = '';
    let foundMarker = false;
    let dataLength = 0;
    let currentByte = '';
    let bitCount = 0;
    
    // Search for the start marker with more flexible approach
    for (let i = 0; i < bytes.length - 8; i++) {
      if (bytes[i] === 0xDE && bytes[i+1] === 0xAD && 
          bytes[i+2] === 0xBE && bytes[i+3] === 0xEF) {
        console.log('Found marker at position:', i);
        foundMarker = true;
        
        // Read the data length (next 4 bytes)
        dataLength = (bytes[i+4] << 24) | (bytes[i+5] << 16) | 
                    (bytes[i+6] << 8) | bytes[i+7];
        console.log('Data length:', dataLength);
        
        // Validate data length (reasonable bounds)
        if (dataLength > 0 && dataLength < 10000) {
          // Extract the encrypted data from LSBs
          let dataIndex = i + 8;
          let extractedBytes = 0;
          
          for (let j = 0; j < dataLength * 8 && dataIndex < bytes.length; j++) {
            // Extract LSB
            const bit = bytes[dataIndex] & 1;
            currentByte += bit.toString();
            bitCount++;
            
            if (bitCount === 8) {
              const charCode = parseInt(currentByte, 2);
              if (charCode === 0) break; // Null terminator
              extractedData += String.fromCharCode(charCode);
              extractedBytes++;
              currentByte = '';
              bitCount = 0;
              
              // Stop if we've extracted enough data
              if (extractedBytes >= dataLength) break;
            }
            dataIndex++;
          }
          console.log('Extracted bytes:', extractedBytes, 'Expected:', dataLength);
        }
        break;
      }
    }
    
    // If we didn't find the marker, try a more flexible approach
    if (!foundMarker) {
      console.log('Marker not found, trying alternative extraction...');
      return extractTextFromImageAlternative(imageBuffer);
    }
    
    console.log('Extraction result - Found marker:', foundMarker, 'Data length:', extractedData.length);
    return (foundMarker && extractedData.length > 0) ? extractedData : null;
  } catch (error) {
    console.error('Error extracting text from image:', error);
    return null;
  }
}

// Alternative extraction method for downloaded images
function extractTextFromImageAlternative(imageBuffer) {
  try {
    console.log('Trying alternative extraction method...');
    const bytes = new Uint8Array(imageBuffer);
    
    // Look for any pattern that might be our encrypted data
    // This is a fallback method for images that might have been processed differently
    
    // Try to find encrypted data patterns (base64-like strings)
    let potentialData = '';
    let inDataSection = false;
    
    for (let i = 0; i < bytes.length - 100; i++) {
      // Look for patterns that might indicate encrypted data
      if (bytes[i] === 0x55 && bytes[i+1] === 0x32 && bytes[i+2] === 0x46) {
        // Found potential base64 start "U2F"
        inDataSection = true;
        let j = i;
        while (j < bytes.length && j < i + 200) {
          const char = String.fromCharCode(bytes[j]);
          if (char.match(/[A-Za-z0-9+/=]/)) {
            potentialData += char;
          } else {
            break;
          }
          j++;
        }
        if (potentialData.length > 20) {
          console.log('Found potential encrypted data:', potentialData.substring(0, 50) + '...');
          return potentialData;
        }
        potentialData = '';
        inDataSection = false;
      }
    }
    
    console.log('Alternative extraction failed');
    return null;
  } catch (error) {
    console.error('Error in alternative extraction:', error);
    return null;
  }
}

// Decrypt image using DES
router.post('/decrypt', auth, async (req, res) => {
  try {
    const { uniqueId, password } = req.body;

    if (!uniqueId || !password) {
      return res.status(400).json({ message: 'Unique ID and password are required' });
    }

    // Find steganography record
    const steganography = await Steganography.findOne({ uniqueId });
    
    if (!steganography) {
      return res.status(404).json({ message: 'Image not found with this ID' });
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, steganography.passwordHash);
    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Invalid password' });
    }

    // Decrypt text using the same algorithm used for encryption
    let decryptedText;
    switch (steganography.algorithm) {
      case 'AES':
        decryptedText = crypto.AES.decrypt(steganography.encryptedText, password).toString(crypto.enc.Utf8);
        break;
      case 'DES':
        decryptedText = crypto.DES.decrypt(steganography.encryptedText, password).toString(crypto.enc.Utf8);
        break;
      case 'RSA':
        decryptedText = crypto.AES.decrypt(steganography.encryptedText, password).toString(crypto.enc.Utf8);
        break;
      default:
        decryptedText = crypto.AES.decrypt(steganography.encryptedText, password).toString(crypto.enc.Utf8);
    }

    if (!decryptedText) {
      // Track failed decryption
      try {
        const analytics = new Analytics({
          userId: req.user.id,
          action: 'decrypt',
          metadata: {
            uniqueId,
            success: false,
            errorMessage: 'Decryption failed - invalid password'
          },
          ipAddress: req.ip || req.connection.remoteAddress,
          userAgent: req.get('User-Agent')
        });
        await analytics.save();
      } catch (analyticsError) {
        console.error('Analytics tracking error:', analyticsError);
      }
      
      return res.status(400).json({ message: 'Decryption failed. Check your password.' });
    }

    // Track successful decryption
    try {
      const analytics = new Analytics({
        userId: req.user.id,
        action: 'decrypt',
        metadata: {
          uniqueId,
          algorithm: steganography.algorithm,
          encryptionStrength: steganography.encryptionStrength,
          textLength: decryptedText.length,
          success: true
        },
        ipAddress: req.ip || req.connection.remoteAddress,
        userAgent: req.get('User-Agent')
      });
      await analytics.save();
    } catch (analyticsError) {
      console.error('Analytics tracking error:', analyticsError);
    }

    res.json({
      message: 'Decryption successful',
      decryptedText,
      imagePath: steganography.encryptedImagePath,
      originalImageName: steganography.originalImageName,
      algorithm: steganography.algorithm,
      encryptionStrength: steganography.encryptionStrength
    });

  } catch (error) {
    console.error('Decryption error:', error);
    res.status(500).json({ message: 'Error during decryption', error: error.message });
  }
});

// Get user's encrypted images
router.get('/my-images', auth, async (req, res) => {
  try {
    const images = await Steganography.find({ userId: req.user.id })
      .select('uniqueId originalImageName createdAt')
      .sort({ createdAt: -1 });

    res.json(images);
  } catch (error) {
    console.error('Error fetching images:', error);
    res.status(500).json({ message: 'Error fetching images', error: error.message });
  }
});

// Get image by unique ID (for viewing)
router.get('/image/:uniqueId', async (req, res) => {
  try {
    const { uniqueId } = req.params;
    
    const steganography = await Steganography.findOne({ uniqueId });
    if (!steganography) {
      return res.status(404).json({ message: 'Image not found' });
    }

    // Check if image file exists
    if (!fs.existsSync(steganography.encryptedImagePath)) {
      return res.status(404).json({ message: 'Image file not found' });
    }

    res.sendFile(path.resolve(steganography.encryptedImagePath));
  } catch (error) {
    console.error('Error serving image:', error);
    res.status(500).json({ message: 'Error serving image', error: error.message });
  }
});

// Get user analytics/statistics
router.get('/analytics', auth, async (req, res) => {
  try {
    const userId = req.user.id;
    
    // Get basic stats
    const totalImages = await Steganography.countDocuments({ userId });
    const totalEncryptions = await Analytics.countDocuments({ 
      userId, 
      action: 'encrypt', 
      'metadata.success': true 
    });
    const totalDecryptions = await Analytics.countDocuments({ 
      userId, 
      action: 'decrypt', 
      'metadata.success': true 
    });
    
    // Get algorithm usage
    const algorithmStats = await Analytics.aggregate([
      { $match: { userId: mongoose.Types.ObjectId(userId), action: 'encrypt', 'metadata.success': true } },
      { $group: { _id: '$metadata.algorithm', count: { $sum: 1 } } }
    ]);
    
    // Get recent activity (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    
    const recentActivity = await Analytics.find({
      userId,
      timestamp: { $gte: sevenDaysAgo }
    }).sort({ timestamp: -1 }).limit(10);
    
    res.json({
      totalImages,
      totalEncryptions,
      totalDecryptions,
      algorithmStats,
      recentActivity
    });
  } catch (error) {
    console.error('Error fetching analytics:', error);
    res.status(500).json({ message: 'Error fetching analytics', error: error.message });
  }
});

// Get shared image information (public endpoint)
router.get('/shared/:uniqueId', async (req, res) => {
  try {
    const { uniqueId } = req.params;
    
    const steganography = await Steganography.findOne({ uniqueId });
    if (!steganography) {
      return res.status(404).json({ message: 'Shared image not found' });
    }

    // Check if image file exists
    if (!fs.existsSync(steganography.encryptedImagePath)) {
      return res.status(404).json({ message: 'Image file not found' });
    }

    // Return image info for the message screen
    res.json({
      message: 'Shared image found',
      uniqueId,
      originalImageName: steganography.originalImageName,
      imageUrl: `${req.protocol}://${req.get('host')}/uploads/encrypted_${uniqueId}.jpg`,
      algorithm: steganography.algorithm,
      encryptionStrength: steganography.encryptionStrength
    });
  } catch (error) {
    console.error('Error serving shared image:', error);
    res.status(500).json({ message: 'Error serving shared image', error: error.message });
  }
});

// Check image match with unique ID and password
router.post('/check-image-match', auth, upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Please upload an image' });
    }

    const { uniqueId, password } = req.body;
    
    if (!uniqueId || !password) {
      return res.status(400).json({ message: 'Unique ID and password are required' });
    }

    console.log('Image match check request for uniqueId:', uniqueId);

    // Find steganography record by unique ID
    const steganography = await Steganography.findOne({ uniqueId: uniqueId.trim().toUpperCase() });
    
    if (!steganography) {
      return res.json({
        isMatch: false,
        message: 'No image found with this Unique ID'
      });
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, steganography.passwordHash);
    if (!isPasswordValid) {
      return res.json({
        isMatch: false,
        message: 'Invalid password for this Unique ID'
      });
    }

    // Check if the uploaded image matches the stored image
    // For now, we'll do a basic file comparison
    // In a real implementation, you might want to do image hash comparison
    const uploadedImageBuffer = fs.readFileSync(req.file.path);
    const storedImageBuffer = fs.readFileSync(steganography.encryptedImagePath);
    
    // Simple size comparison (in production, use proper image comparison)
    const isImageMatch = uploadedImageBuffer.length === storedImageBuffer.length;
    
    // Clean up uploaded file
    fs.unlinkSync(req.file.path);

    if (isImageMatch) {
      // Track successful match
      try {
        const analytics = new Analytics({
          userId: req.user.id,
          action: 'image_match',
          metadata: {
            uniqueId,
            success: true,
            algorithm: steganography.algorithm,
            encryptionStrength: steganography.encryptionStrength
          },
          ipAddress: req.ip || req.connection.remoteAddress,
          userAgent: req.get('User-Agent')
        });
        await analytics.save();
      } catch (analyticsError) {
        console.error('Analytics tracking error:', analyticsError);
      }

      return res.json({
        isMatch: true,
        message: 'Image verified successfully',
        uniqueId: steganography.uniqueId,
        algorithm: steganography.algorithm,
        encryptionStrength: steganography.encryptionStrength,
        originalImageName: steganography.originalImageName
      });
    } else {
      // Track failed match
      try {
        const analytics = new Analytics({
          userId: req.user.id,
          action: 'image_match',
          metadata: {
            uniqueId,
            success: false,
            errorMessage: 'Image file does not match stored image'
          },
          ipAddress: req.ip || req.connection.remoteAddress,
          userAgent: req.get('User-Agent')
        });
        await analytics.save();
      } catch (analyticsError) {
        console.error('Analytics tracking error:', analyticsError);
      }

      return res.json({
        isMatch: false,
        message: 'Image file does not match the stored image for this Unique ID'
      });
    }

  } catch (error) {
    console.error('Image match check error:', error);
    // Clean up uploaded file if it exists
    if (req.file && req.file.path) {
      try {
        fs.unlinkSync(req.file.path);
      } catch (cleanupError) {
        console.error('Cleanup error:', cleanupError);
      }
    }
    res.status(500).json({ message: 'Error during image match check', error: error.message });
  }
});

// Share encrypted image with a registered user by email
router.post('/share', auth, async (req, res) => {
  try {
    const { uniqueId, recipientEmail } = req.body;

    if (!uniqueId || !recipientEmail) {
      return res.status(400).json({ message: 'uniqueId and recipientEmail are required' });
    }

    const recipient = await User.findOne({ email: recipientEmail.trim().toLowerCase() });
    if (!recipient) {
      return res.status(404).json({ message: 'Recipient email is not registered' });
    }

    const steganography = await Steganography.findOne({ uniqueId });
    if (!steganography) {
      return res.status(404).json({ message: 'Image not found' });
    }

    // Ensure the requester owns this image
    if (String(steganography.userId) !== String(req.user.id)) {
      return res.status(403).json({ message: 'You are not allowed to share this image' });
    }

    if (!fs.existsSync(steganography.encryptedImagePath)) {
      return res.status(404).json({ message: 'Image file not found' });
    }

    // Get sender information
    const sender = await User.findById(req.user.id);

    // Create message record
    const message = new Message({
      uniqueId,
      senderId: req.user.id,
      recipientId: recipient._id,
      senderEmail: sender.email,
      recipientEmail: recipient.email,
      senderName: sender.fullName,
      recipientName: recipient.fullName
    });

    await message.save();

    const shareUrl = `${req.protocol}://${req.get('host')}/api/steganography/shared/${uniqueId}`;

    // Track analytics (share)
    try {
      const analytics = new Analytics({
        userId: req.user.id,
        action: 'share',
        metadata: {
          uniqueId,
          recipientEmail,
          recipientId: recipient._id,
          messageId: message._id,
          success: true
        },
        ipAddress: req.ip || req.connection.remoteAddress,
        userAgent: req.get('User-Agent')
      });
      await analytics.save();
    } catch (analyticsError) {
      console.error('Analytics tracking error:', analyticsError);
    }

    return res.json({
      message: 'Image shared successfully with registered user',
      shareUrl,
      recipientName: recipient.fullName,
      recipientEmail: recipient.email,
      uniqueId,
      messageId: message._id,
      instructions: 'The recipient can access the shared image using the unique ID and password.'
    });
  } catch (error) {
    console.error('Share error:', error);
    return res.status(500).json({ message: 'Error generating share link', error: error.message });
  }
});

// Get received messages for the current user
router.get('/messages/received', auth, async (req, res) => {
  try {
    const messages = await Message.find({ recipientId: req.user.id })
      .populate('senderId', 'fullName email')
      .sort({ createdAt: -1 });

    // Get steganography data for each message
    const messagesWithSteganography = await Promise.all(
      messages.map(async (msg) => {
        const steganography = await Steganography.findOne({ uniqueId: msg.uniqueId });
        return {
          _id: msg._id,
          uniqueId: msg.uniqueId,
          senderName: msg.senderName,
          senderEmail: msg.senderEmail,
          originalImageName: steganography ? steganography.originalImageName : 'Unknown',
          algorithm: steganography ? steganography.algorithm : 'Unknown',
          encryptionStrength: steganography ? steganography.encryptionStrength : 'Unknown',
          isRead: msg.isRead,
          isDecrypted: msg.isDecrypted,
          decryptedAt: msg.decryptedAt,
          createdAt: msg.createdAt,
          imageUrl: `${req.protocol}://${req.get('host')}/api/steganography/image/${msg.uniqueId}`
        };
      })
    );

    res.json({
      success: true,
      messages: messagesWithSteganography
    });
  } catch (error) {
    console.error('Error fetching received messages:', error);
    res.status(500).json({ message: 'Error fetching received messages', error: error.message });
  }
});

// Get sent messages for the current user
router.get('/messages/sent', auth, async (req, res) => {
  try {
    const messages = await Message.find({ senderId: req.user.id })
      .populate('recipientId', 'fullName email')
      .sort({ createdAt: -1 });

    // Get steganography data for each message
    const messagesWithSteganography = await Promise.all(
      messages.map(async (msg) => {
        const steganography = await Steganography.findOne({ uniqueId: msg.uniqueId });
        return {
          _id: msg._id,
          uniqueId: msg.uniqueId,
          recipientName: msg.recipientName,
          recipientEmail: msg.recipientEmail,
          originalImageName: steganography ? steganography.originalImageName : 'Unknown',
          algorithm: steganography ? steganography.algorithm : 'Unknown',
          encryptionStrength: steganography ? steganography.encryptionStrength : 'Unknown',
          isRead: msg.isRead,
          isDecrypted: msg.isDecrypted,
          decryptedAt: msg.decryptedAt,
          createdAt: msg.createdAt,
          imageUrl: `${req.protocol}://${req.get('host')}/api/steganography/image/${msg.uniqueId}`
        };
      })
    );

    res.json({
      success: true,
      messages: messagesWithSteganography
    });
  } catch (error) {
    console.error('Error fetching sent messages:', error);
    res.status(500).json({ message: 'Error fetching sent messages', error: error.message });
  }
});

// Mark message as read
router.put('/messages/:messageId/read', auth, async (req, res) => {
  try {
    const { messageId } = req.params;
    
    const message = await Message.findOneAndUpdate(
      { _id: messageId, recipientId: req.user.id },
      { isRead: true },
      { new: true }
    );

    if (!message) {
      return res.status(404).json({ message: 'Message not found' });
    }

    res.json({
      success: true,
      message: 'Message marked as read'
    });
  } catch (error) {
    console.error('Error marking message as read:', error);
    res.status(500).json({ message: 'Error marking message as read', error: error.message });
  }
});

// Mark message as decrypted
router.put('/messages/:messageId/decrypted', auth, async (req, res) => {
  try {
    const { messageId } = req.params;
    
    const message = await Message.findOneAndUpdate(
      { _id: messageId, recipientId: req.user.id },
      { 
        isDecrypted: true,
        decryptedAt: new Date()
      },
      { new: true }
    );

    if (!message) {
      return res.status(404).json({ message: 'Message not found' });
    }

    res.json({
      success: true,
      message: 'Message marked as decrypted'
    });
  } catch (error) {
    console.error('Error marking message as decrypted:', error);
    res.status(500).json({ message: 'Error marking message as decrypted', error: error.message });
  }
});

// Get message details by ID
router.get('/messages/:messageId', auth, async (req, res) => {
  try {
    const { messageId } = req.params;
    
    const message = await Message.findOne({ 
      _id: messageId, 
      $or: [
        { recipientId: req.user.id },
        { senderId: req.user.id }
      ]
    })
    .populate('senderId', 'fullName email')
    .populate('recipientId', 'fullName email');

    if (!message) {
      return res.status(404).json({ message: 'Message not found' });
    }

    // Get steganography data
    const steganography = await Steganography.findOne({ uniqueId: message.uniqueId });

    res.json({
      success: true,
      message: {
        _id: message._id,
        uniqueId: message.uniqueId,
        senderName: message.senderName,
        senderEmail: message.senderEmail,
        recipientName: message.recipientName,
        recipientEmail: message.recipientEmail,
        originalImageName: steganography ? steganography.originalImageName : 'Unknown',
        algorithm: steganography ? steganography.algorithm : 'Unknown',
        encryptionStrength: steganography ? steganography.encryptionStrength : 'Unknown',
        isRead: message.isRead,
        isDecrypted: message.isDecrypted,
        decryptedAt: message.decryptedAt,
        createdAt: message.createdAt,
        imageUrl: `${req.protocol}://${req.get('host')}/api/steganography/image/${message.uniqueId}`
      }
    });
  } catch (error) {
    console.error('Error fetching message details:', error);
    res.status(500).json({ message: 'Error fetching message details', error: error.message });
  }
});

module.exports = router;
