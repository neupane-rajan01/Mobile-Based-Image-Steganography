# Enhanced Image Steganography App - Setup Guide

## 🚀 New Features Added

### ✨ Major Enhancements
1. **Image Gallery** - View all your encrypted images in one place
2. **Batch Encryption** - Encrypt multiple images at once
3. **Image Preview** - Preview images before decryption
4. **Multiple Encryption Algorithms** - AES, DES, and RSA support
5. **Dark Mode** - Complete theme system with light/dark modes
6. **Analytics Dashboard** - Track your usage statistics
7. **Enhanced UI/UX** - Modern, responsive design
8. **Settings Screen** - Comprehensive app settings

### 🔧 Technical Improvements
- **Analytics Tracking** - User behavior and usage analytics
- **Enhanced Security** - Multiple encryption algorithms
- **Better Error Handling** - Comprehensive error management
- **Performance Optimization** - Improved loading and responsiveness
- **Theme System** - Centralized theming with context

## 📋 Prerequisites

- Node.js (v14 or higher)
- MongoDB (local or cloud)
- Expo CLI
- Android Studio / Xcode (for mobile development)

## 🛠️ Installation & Setup

### Backend Setup

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Create .env file:**
   ```env
   MONGODB_URI=mongodb://localhost:27017/steganography
   JWT_SECRET=your_super_secret_jwt_key_here
   PORT=5000
   MAX_FILE_SIZE=5242880
   UPLOAD_DIR=uploads
   ```

4. **Start MongoDB service**

5. **Run the server:**
   ```bash
   npm run dev
   ```

### Frontend Setup

1. **Navigate to frontend directory:**
   ```bash
   cd frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Update API configuration:**
   - Edit `frontend/config/api.js`
   - Change `BASE_URL` to your computer's IP address
   - Example: `BASE_URL: 'http://192.168.1.65:5000'`

4. **Start the Expo development server:**
   ```bash
   npm start
   ```

5. **Run on device/emulator:**
   - Scan QR code with Expo Go app (Android/iOS)
   - Press 'a' for Android emulator
   - Press 'i' for iOS simulator

## 🎯 New Features Usage

### 1. Image Gallery
- Access from home screen → "My Images"
- View all your encrypted images
- Tap any image to decrypt it
- See creation dates and unique IDs

### 2. Batch Encryption
- Access from home screen → "Batch Encrypt"
- Select multiple images at once
- Enter message and password once
- Get individual unique IDs for each image

### 3. Enhanced Encryption
- Choose from AES, DES, or RSA algorithms
- Select encryption strength (128-bit or 256-bit)
- View encryption details in decryption results

### 4. Dark Mode
- Access from home screen → Settings (gear icon)
- Toggle dark mode on/off
- Theme preference is saved automatically

### 5. Analytics Dashboard
- Access from Settings → Analytics
- View usage statistics
- See algorithm usage patterns
- Track recent activity

## 🔒 Security Features

### Encryption Algorithms
- **AES (Advanced Encryption Standard)** - Industry standard, fast and secure
- **DES (Data Encryption Standard)** - Legacy algorithm, still widely used
- **RSA (Rivest-Shamir-Adleman)** - Public-key cryptography

### Security Best Practices
- All passwords are hashed with bcrypt
- JWT tokens for authentication
- File validation and size limits
- Input sanitization and validation
- Secure file storage

## 📊 Analytics & Tracking

The app now tracks:
- Total images encrypted/decrypted
- Algorithm usage statistics
- Recent activity logs
- Success/failure rates
- User behavior patterns

## 🎨 UI/UX Improvements

### Theme System
- Light and dark mode support
- Consistent color scheme
- Responsive design
- Modern card-based layout

### Enhanced Navigation
- Intuitive screen flow
- Back button consistency
- Loading states
- Error handling with user-friendly messages

## 🐛 Troubleshooting

### Common Issues

1. **Connection Issues**
   - Ensure backend is running on correct port
   - Check IP address in API config
   - Verify network connectivity

2. **Image Upload Issues**
   - Check file size (max 5MB)
   - Ensure image format is supported
   - Verify storage permissions

3. **Authentication Issues**
   - Clear app data and re-login
   - Check JWT token expiration
   - Verify backend authentication middleware

### Debug Mode
- Enable console logging in development
- Check network requests in browser dev tools
- Monitor backend logs for errors

## 📱 Mobile Development

### Android
- Use Android Studio emulator
- Enable USB debugging for physical devices
- Install Expo Go from Play Store

### iOS
- Use Xcode simulator
- Install Expo Go from App Store
- Ensure proper provisioning profiles

## 🔄 API Endpoints

### Authentication
- `POST /api/register` - User registration
- `POST /api/login` - User login

### Steganography
- `POST /api/steganography/encrypt` - Encrypt image with text
- `POST /api/steganography/decrypt` - Decrypt image to reveal text
- `GET /api/steganography/my-images` - Get user's encrypted images
- `GET /api/steganography/image/:uniqueId` - Get image by unique ID
- `GET /api/steganography/analytics` - Get user analytics

## 🚀 Deployment

### Backend Deployment
1. Set up MongoDB Atlas or local MongoDB
2. Configure environment variables
3. Deploy to Heroku, AWS, or similar platform
4. Update CORS settings for production

### Frontend Deployment
1. Build for production
2. Deploy to Expo or app stores
3. Update API endpoints for production
4. Test on various devices

## 📈 Performance Optimization

- Image compression with Sharp
- Lazy loading for image gallery
- Efficient database queries
- Caching strategies
- Memory management

## 🔮 Future Enhancements

Potential features for future versions:
- Export/import functionality
- Two-factor authentication
- Biometric authentication
- Cloud storage integration
- Advanced analytics
- Multi-language support
- Offline mode

## 📞 Support

For support and questions:
- Check the troubleshooting section
- Review error logs
- Contact development team
- Submit issues on GitHub

---

**Note**: This enhanced version maintains backward compatibility with existing encrypted images while adding powerful new features for better user experience and security.
