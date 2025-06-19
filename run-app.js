const { exec } = require('child_process');
const fs = require('fs');
const path = require('path');
const readline = require('readline');

// Interactive CLI
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

// Define the package name from app.json
const PACKAGE_NAME = 'com.mike1218.boltexponativewind';

// Check if a device is connected
function checkDevice() {
  return new Promise((resolve) => {
    exec('adb devices', (error, stdout) => {
      if (error) {
        console.error('Error checking devices:', error);
        resolve(false);
        return;
      }
      
      const devices = stdout.toString().split('\n');
      const connectedDevices = devices.filter(line => 
        line.includes('device') && !line.includes('List of devices')
      );
      
      if (connectedDevices.length === 0) {
        console.log('❌ No Android device connected. Please connect your device and enable USB debugging.');
        resolve(false);
      } else {
        console.log('✅ Device connected:', connectedDevices[0]);
        resolve(true);
      }
    });
  });
}

// Install the APK
function installAPK(apkPath) {
  return new Promise((resolve) => {
    console.log(`📱 Installing APK: ${apkPath}`);
    
    exec(`adb install -r "${apkPath}"`, (error, stdout, stderr) => {
      if (error) {
        console.error('❌ Error installing APK:', error.message);
        resolve(false);
        return;
      }
      
      if (stderr) {
        console.error('⚠️ Install warnings:', stderr);
      }
      
      console.log('✅ APK installed successfully');
      resolve(true);
    });
  });
}

// Launch the app
function launchApp() {
  return new Promise((resolve) => {
    console.log(`🚀 Launching app: ${PACKAGE_NAME}`);
    
    exec(`adb shell monkey -p ${PACKAGE_NAME} -c android.intent.category.LAUNCHER 1`, (error) => {
      if (error) {
        console.error('❌ Error launching app:', error.message);
        resolve(false);
        return;
      }
      
      console.log('✅ App launched successfully');
      resolve(true);
    });
  });
}

// Start dev server
function startDevServer() {
  console.log('🔄 Starting Expo development server...');
  
  const server = exec('npx expo start --dev-client');
  
  server.stdout.on('data', (data) => {
    console.log(data);
  });
  
  server.stderr.on('data', (data) => {
    console.error(data);
  });
  
  return server;
}

// Find APK files in Downloads folder
function findAPKs() {
  const homeDir = process.env.USERPROFILE; // Windows
  const downloadsDir = path.join(homeDir, 'Downloads');
  
  try {
    const files = fs.readdirSync(downloadsDir);
    return files
      .filter(file => file.endsWith('.apk'))
      .map(file => path.join(downloadsDir, file));
  } catch (error) {
    console.error('Error reading Downloads folder:', error.message);
    return [];
  }
}

// Main function
async function main() {
  console.log('==================================');
  console.log('📱 EXPO APP INSTALLER AND RUNNER');
  console.log('==================================');
  
  // Check for connected device
  const deviceConnected = await checkDevice();
  if (!deviceConnected) {
    rl.close();
    return;
  }
  
  // Find APKs
  const apkFiles = findAPKs();
  
  if (apkFiles.length === 0) {
    console.log('No APK files found in Downloads folder.');
    rl.question('Enter the full path to your APK file: ', async (apkPath) => {
      if (!apkPath || !fs.existsSync(apkPath)) {
        console.log('Invalid path or no file provided. Skipping installation.');
        startDevServer();
        return;
      }
      
      const installed = await installAPK(apkPath);
      if (installed) {
        await launchApp();
      }
      startDevServer();
    });
    return;
  }
  
  // Show available APKs
  console.log('\nFound APK files:');
  apkFiles.forEach((file, index) => {
    console.log(`${index + 1}. ${path.basename(file)}`);
  });
  
  rl.question('\nSelect APK to install (number) or press Enter to skip: ', async (answer) => {
    let apkPath = null;
    
    if (answer && !isNaN(parseInt(answer))) {
      const index = parseInt(answer) - 1;
      if (index >= 0 && index < apkFiles.length) {
        apkPath = apkFiles[index];
      }
    }
    
    if (apkPath) {
      const installed = await installAPK(apkPath);
      if (installed) {
        await launchApp();
      }
    } else {
      console.log('Skipping APK installation.');
    }
    
    // Start dev server in all cases
    startDevServer();
  });
}

// Run the main function
main(); 