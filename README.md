<<<<<<< HEAD
# Image Steganography Mobile App

A mobile-based image steganography application that allows users to hide and reveal secret messages in images using AES encryption and DES decryption algorithms.

## Features

### 🔐 Authentication System
- User registration and login
- Secure password storage with bcrypt hashing
- JWT token-based authentication

### 🖼️ Image Encryption
- Upload images from device gallery
- Hide secret messages using AES encryption algorithm
- Password-protected encryption
- Generate unique 5-character IDs for encrypted images
- Image processing and optimization

### 🔓 Image Decryption
- Retrieve hidden messages using unique IDs
- Password verification for security
- DES decryption algorithm
- Display decrypted text in read-only format

### 📱 Mobile-First Design
- React Native with Expo
- Modern, intuitive UI/UX
- Responsive design for all screen sizes
- Smooth navigation between screens

## Technology Stack

### Backend
- **Node.js** with Express.js
- **MongoDB** with Mongoose ODM
- **Multer** for file uploads
- **Sharp** for image processing
- **Crypto-js** for encryption/decryption
- **bcryptjs** for password hashing
- **JWT** for authentication

### Frontend
- **React Native** with Expo
- **React Navigation** for screen navigation
- **Expo Image Picker** for image selection
- **AsyncStorage** for local data persistence
- **Axios** for API communication

## Project Structure

```
├── backend/
│   ├── config/
│   │   └── db.js                 # Database configuration
│   ├── middleware/
│   │   └── authMiddlewar.js      # JWT authentication middleware
│   ├── models/
│   │   ├── User.js               # User model
│   │   └── steganography.js      # Steganography model
│   ├── routes/
│   │   ├── auth.js               # Authentication routes
│   │   └── steganography.js      # Steganography API routes
│   ├── uploads/                  # Encrypted image storage
│   ├── package.json
│   └── server.js                 # Main server file
├── frontend/
│   ├── screens/
│   │   ├── SteganographyHomeScreen.js    # Main home screen
│   │   ├── EncryptScreen.js              # Image encryption screen
│   │   ├── DecryptScreen.js              # Image decryption screen
│   │   ├── SteganographyLoginScreen.js   # Login screen
│   │   └── SteganographyRegisterScreen.js # Registration screen
│   ├── SteganographyApp.js               # Main app component
│   └── package.json
└── README.md
```

## Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- MongoDB
- Expo CLI
- Android Studio / Xcode (for mobile development)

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
   JWT_SECRET=your_jwt_secret_key_here
   PORT=5000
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

3. **Start the Expo development server:**
   ```bash
   npm start
   ```

4. **Run on device/emulator:**
   - Scan QR code with Expo Go app (Android/iOS)
   - Press 'a' for Android emulator
   - Press 'i' for iOS simulator

## API Endpoints

### Authentication
- `POST /api/register` - User registration
- `POST /api/login` - User login

### Steganography
- `POST /api/steganography/encrypt` - Encrypt image with text
- `POST /api/steganography/decrypt` - Decrypt image to reveal text
- `GET /api/steganography/my-images` - Get user's encrypted images
- `GET /api/steganography/image/:uniqueId` - Get image by unique ID

## Usage Guide

### 1. User Registration/Login
- Create a new account or login with existing credentials
- Secure authentication with JWT tokens

### 2. Image Encryption
- Navigate to the Encrypt screen
- Select an image from your device gallery
- Enter the secret message you want to hide
- Set a password for security
- Submit to encrypt the image
- **Save the unique ID** - you'll need it to decrypt later!

### 3. Image Decryption
- Navigate to the Decrypt screen
- Enter the unique ID of the encrypted image
- Enter the password used during encryption
- View the revealed secret message

## Security Features

- **Password Hashing**: All passwords are hashed using bcrypt
- **JWT Authentication**: Secure token-based authentication
- **File Validation**: Only image files are accepted
- **Unique IDs**: 5-character alphanumeric IDs for image identification
- **Encryption**: AES algorithm for text encryption
- **Access Control**: Users can only access their own encrypted images

## File Storage

- Encrypted images are stored in the `backend/uploads/` directory
- Original uploaded files are automatically cleaned up after processing
- Images are optimized using Sharp for better performance

## Error Handling

- Comprehensive error handling for all API endpoints
- User-friendly error messages
- Input validation and sanitization
- Graceful fallbacks for failed operations

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support and questions, please open an issue in the GitHub repository.

---

**Note**: This application is for educational and legitimate use only. Always ensure you have permission to encrypt/decrypt images and respect privacy laws and regulations.

=======
# Mobile-Based-Image-Steganography
>>>>>>> 2ff433759fa7a738fb5cc492332a4a6c0a34a819
