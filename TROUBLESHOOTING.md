# 🔧 Troubleshooting Guide

## Issues Fixed

### ✅ 1. Picker Component Error
**Problem**: `Picker has been removed from React Native`
**Solution**: 
- Installed `@react-native-picker/picker` package
- Updated import in `EncryptScreen.js`:
  ```javascript
  import { Picker } from '@react-native-picker/picker';
  ```

### ✅ 2. Navigation Warning
**Problem**: `Non-serializable values were found in the navigation state`
**Solution**: 
- Replaced function passing with callback approach
- Updated `App.js`, `LoginScreen.js`, `RegisterScreen.js`, and `HomeScreen.js`
- Now uses `onLogin` and `onLogout` callbacks instead of direct function passing

### 🔄 3. Authentication Errors (401)
**Problem**: `Request failed with status code 401`
**Possible Causes & Solutions**:

#### A. Backend Server Not Running
```bash
cd backend
npm run dev
```
**Expected Output**: 
```
🚀 Steganography server running on 0.0.0.0:5000
📁 Upload directory: uploads
🗄️  Database: mongodb://...
🌐 Server accessible at: http://localhost:5000
🔒 Health check: http://localhost:5000/health
```

#### B. MongoDB Connection Issues
**Check MongoDB Atlas connection**:
- Ensure MongoDB Atlas cluster is running
- Verify connection string in `backend/config/config.js`
- Check if IP whitelist includes your current IP

#### C. JWT Token Issues
**Clear app data and re-login**:
1. Clear AsyncStorage in the app
2. Restart the app
3. Register a new account or login again

#### D. Network Configuration
**Update API configuration**:
1. Find your computer's IP address:
   - Windows: `ipconfig`
   - Mac/Linux: `ifconfig`
2. Update `frontend/config/api.js`:
   ```javascript
   BASE_URL: 'http://YOUR_IP_ADDRESS:5000'
   ```

## 🚀 Quick Setup Checklist

### Backend Setup
1. **Navigate to backend directory**:
   ```bash
   cd backend
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Create .env file** (if not exists):
   ```env
   MONGODB_URI=mongodb+srv://root:root@nodetutorial.aeviytp.mongodb.net/imagestegno?retryWrites=true&w=majority&appName=nodetutorial
   JWT_SECRET=your_super_secret_jwt_key_here
   PORT=5000
   MAX_FILE_SIZE=5242880
   UPLOAD_DIR=uploads
   ```

4. **Start the server**:
   ```bash
   npm run dev
   ```

### Frontend Setup
1. **Navigate to frontend directory**:
   ```bash
   cd frontend
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Update API configuration**:
   - Edit `frontend/config/api.js`
   - Change `BASE_URL` to your computer's IP address

4. **Start the app**:
   ```bash
   npm start
   ```

## 🔍 Debugging Steps

### 1. Check Backend Health
Visit: `http://localhost:5000/health`
**Expected Response**:
```json
{
  "status": "OK",
  "message": "Steganography server is running"
}
```

### 2. Test API Endpoints
**Register endpoint**:
```bash
curl -X POST http://localhost:5000/api/register \
  -H "Content-Type: application/json" \
  -d '{"fullName":"Test User","email":"test@example.com","password":"password123"}'
```

### 3. Check Network Connectivity
- Ensure both frontend and backend are on the same network
- Check firewall settings
- Verify port 5000 is not blocked

### 4. Clear App Data
**For React Native/Expo**:
- Clear app data in device settings
- Or restart the Expo development server

## 🐛 Common Error Messages

### "Network Error"
- Backend server not running
- Wrong IP address in API config
- Network connectivity issues

### "401 Unauthorized"
- Invalid or expired JWT token
- User not logged in
- Backend authentication middleware issue

### "500 Internal Server Error"
- Database connection issues
- Missing environment variables
- Server-side code errors

### "Image not found"
- File upload issues
- Incorrect file path
- File system permissions

## 📱 Mobile-Specific Issues

### Android
- Enable USB debugging
- Check network permissions
- Ensure device and computer are on same network

### iOS
- Check network permissions
- Ensure proper provisioning profiles
- Verify device and computer network connectivity

## 🔧 Advanced Troubleshooting

### 1. Enable Debug Logging
**Backend**: Add console.log statements in routes
**Frontend**: Check React Native debugger or console

### 2. Database Issues
**Check MongoDB Atlas**:
- Cluster status
- Connection string
- IP whitelist
- Database permissions

### 3. File Upload Issues
**Check**:
- File size limits (5MB max)
- File type validation
- Storage permissions
- Upload directory exists

## 📞 Getting Help

If issues persist:
1. Check the console logs for detailed error messages
2. Verify all setup steps are completed
3. Test with a simple API call first
4. Check network connectivity between frontend and backend
5. Ensure all dependencies are installed correctly

## 🎯 Success Indicators

**Backend Running Successfully**:
- Server starts without errors
- Health check endpoint responds
- Database connection established
- Upload directory created

**Frontend Working**:
- App loads without crashes
- Login/register works
- API calls succeed
- Images can be uploaded and encrypted

---

**Note**: Most issues are related to network configuration or backend server not running. Ensure the backend is running and accessible from your frontend device.
