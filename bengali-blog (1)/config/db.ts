import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

let useLocalFallback = false;

// Safely mask username and password credentials for debug logs
function maskURI(uri: string): string {
  try {
    return uri.replace(/(mongodb(?:\+srv)?:\/\/)([^:]+):([^@]+)@/, '$1$2:******@');
  } catch {
    return 'URL_PAST_LIMITS_OR_INVALID';
  }
}

export async function connectDB(): Promise<void> {
  const uri = process.env.MONGODB_URI;

  console.log('\n🔍 [Database Init] Attempting to read environment variable configuration...');

  if (!uri) {
    console.warn('================================================================');
    console.warn('⚠️  MONGODB_URI environment variable is not defined or is empty!');
    console.warn('🔄 dotenv could not read it, likely because the .env file is missing or misplaced.');
    console.warn('⚡ Fallback Activated: The API will run using the embedded local JSON file-DB.');
    console.warn('📂 Files stored locally under: /data/');
    console.warn('================================================================\n');
    useLocalFallback = true;
    return;
  }

  // Check if user left the database password placeholder in the URI
  if (uri.includes('<db_password>') || uri.includes('<password>')) {
    console.error('================================================================');
    console.error('❌ MONGODB_URI error: The password placeholder <db_password> was detected.');
    console.error('👉 Action Required: Replace "<db_password>" inside your .env file with your actual Atlas Database User password.');
    console.error('🔄 Falling back to offline local file storage for safety.');
    console.error('================================================================\n');
    useLocalFallback = true;
    return;
  }

  const masked = maskURI(uri);
  console.log(`📡 Connecting to MongoDB target: "${masked}"...`);

  try {
    // Standard Mongoose connection sequence
    await mongoose.connect(uri, {
      connectTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    });
    console.log('✅ Successfully connected to MongoDB database!');
    useLocalFallback = false;
  } catch (error) {
    console.error('❌ Failed to connect to MongoDB server:', error instanceof Error ? error.message : error);
    console.log('⚡ Fallback: Switching to offline local JSON database store due to connection failure.');
    useLocalFallback = true;
  }
}

export function isUsingLocalDB(): boolean {
  return useLocalFallback || !process.env.MONGODB_URI;
}
