const mongoose = require('mongoose');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb+srv://new_user1:IBuQp1DxBpbX4afQ@cluster0.m1atymf.mongodb.net/mirrormind?retryWrites=true&w=majority';

console.log('Testing MongoDB connection...');
console.log('Connection string (masked):', MONGODB_URI.replace(/:[^:@]+@/, ':****@'));

mongoose.connect(MONGODB_URI, {
  serverSelectionTimeoutMS: 5000,
})
.then(() => {
  console.log('✅ Connection successful!');
  process.exit(0);
})
.catch((error) => {
  console.error('❌ Connection failed!');
  console.error('Error:', error.message);
  
  if (error.message.includes('authentication') || error.message.includes('bad auth')) {
    console.error('\n🔧 AUTHENTICATION ERROR - Solutions:');
    console.error('1. Verify username and password in MongoDB Atlas:');
    console.error('   → Go to: https://cloud.mongodb.com');
    console.error('   → Click "Database Access"');
    console.error('   → Find user: new_user1');
    console.error('   → Click "Edit" to verify/reset password');
    console.error('\n2. Reset the password:');
    console.error('   → Click "Edit Password"');
    console.error('   → Enter a new password (save it!)');
    console.error('   → Update .env.local with the new password');
    console.error('\n3. Create a new database user:');
    console.error('   → Click "Add New Database User"');
    console.error('   → Username: mirrormind_user');
    console.error('   → Password: (choose a simple password)');
    console.error('   → Role: readWrite');
    console.error('   → Use new credentials in connection string');
  }
  
  process.exit(1);
});
