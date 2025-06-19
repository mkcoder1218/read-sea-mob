const { exec } = require('child_process');
const fs = require('fs');
const path = require('path');

// Ensure logs directory exists
const logsDir = path.join(__dirname, '..', 'logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir);
}

// Current timestamp for log file name
const timestamp = new Date().toISOString().replace(/:/g, '-');
const logFilePath = path.join(logsDir, `rn-logs-${timestamp}.txt`);

console.log('Starting log capture...');
console.log(`Logs will be saved to: ${logFilePath}`);
console.log('Press Ctrl+C to stop capturing logs');

// Create a write stream for the log file
const logFileStream = fs.createWriteStream(logFilePath, { flags: 'a' });

// Log header with timestamp and instructions
logFileStream.write(`
========================================
React Native Debug Log Capture
Started: ${new Date().toLocaleString()}
========================================

INSTRUCTIONS:
1. Reproduce the error in your app
2. Look for lines with "Exception" or "Error" in this log
3. Check for ViewManagerDelegate errors
4. The file will be saved at: ${logFilePath}

========================================

`);

// Platform check
if (process.platform === 'win32') {
  console.log('Windows detected, assuming Android SDK is in PATH');
  
  // Using ADB to capture logs (this assumes ADB is in PATH)
  const logProcess = exec('adb logcat -s ReactNative:V ReactNativeJS:V AndroidRuntime:E System.err:W *:S');
  
  logProcess.stdout.pipe(logFileStream);
  logProcess.stderr.pipe(logFileStream);
  
  logProcess.stdout.on('data', (data) => {
    // Echo to console and highlight errors
    const lines = data.toString().split('\n');
    lines.forEach(line => {
      if (line.includes('Exception') || line.includes('Error') || 
          line.includes('FATAL') || line.includes('ViewManagerDelegate')) {
        console.log('\x1b[31m%s\x1b[0m', line); // Red text for errors
      } else {
        console.log(line);
      }
    });
  });
  
  logProcess.on('error', (error) => {
    console.error('Error executing ADB command:', error.message);
    console.log('Make sure Android SDK is installed and ADB is in your PATH');
    console.log('You can also try running:');
    console.log('  npx @react-native-community/cli doctor');
    process.exit(1);
  });
} else {
  console.log('For macOS/Linux, please ensure ADB is in your PATH');
  // Similar code for non-Windows platforms...
}

// Cleanup on exit
process.on('SIGINT', () => {
  console.log('Stopping log capture...');
  logFileStream.end(`
========================================
Log capture ended: ${new Date().toLocaleString()}
========================================
  `);
  process.exit();
}); 