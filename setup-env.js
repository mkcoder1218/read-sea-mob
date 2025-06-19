#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

// Default API URL - same as in eas.json
const DEFAULT_API_URL = 'https://read-sea-api.onrender.com';

const envPath = path.join(__dirname, '..', '.env');
console.log('\n📝 Checking environment configuration...');

// Check if .env exists
if (fs.existsSync(envPath)) {
  console.log('✅ .env file exists');
  // Read .env file to check for required variables
  const envContent = fs.readFileSync(envPath, 'utf8');
  const envVars = envContent.split('\n').reduce((acc, line) => {
    const match = line.match(/^(\w+)=(.*)$/);
    if (match) {
      acc[match[1]] = match[2];
    }
    return acc;
  }, {});

  // Check for EXPO_PUBLIC_API_URL
  if (!envVars.EXPO_PUBLIC_API_URL) {
    console.log('⚠️ EXPO_PUBLIC_API_URL is not set in .env file, using default');
    const updatedEnvContent = envContent + `\nEXPO_PUBLIC_API_URL=${DEFAULT_API_URL}`;
    fs.writeFileSync(envPath, updatedEnvContent);
    console.log(`✅ Updated .env file with EXPO_PUBLIC_API_URL=${DEFAULT_API_URL}`);
  } else {
    console.log(`✓ EXPO_PUBLIC_API_URL = ${envVars.EXPO_PUBLIC_API_URL}`);
  }
} else {
  console.log('❌ .env file does not exist. Creating one now...');
  const envContent = `EXPO_PUBLIC_API_URL=${DEFAULT_API_URL}`;
  fs.writeFileSync(envPath, envContent);
  console.log(`✅ Created .env file with EXPO_PUBLIC_API_URL=${DEFAULT_API_URL}`);
}

console.log('\n🎉 Environment setup complete!\n'); 