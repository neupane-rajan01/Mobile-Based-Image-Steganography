module.exports = {
  // Database Configuration
  mongodb: {
    uri: process.env.MONGODB_URI || "mongodb+srv://root:root@nodetutorial.aeviytp.mongodb.net/imagestegno?retryWrites=true&w=majority&appName=nodetutorial"
  },
  
  // JWT Configuration
  jwt: {
    secret: process.env.JWT_SECRET || 'your_super_secret_jwt_key_here',
    expiresIn: '7d'
  },
  
  // Server Configuration
  server: {
    port: process.env.PORT || 5000
  },
  
  // File Upload Configuration
  upload: {
    maxFileSize: process.env.MAX_FILE_SIZE || 5 * 1024 * 1024, // 5MB
    uploadDir: process.env.UPLOAD_DIR || 'uploads'
  }
};

