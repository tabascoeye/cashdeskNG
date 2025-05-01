#!/usr/bin/env node

/**
 * HTTPS Setup Script for CashdeskNG
 * This script helps configure HTTPS with Let's Encrypt certificates
 * 
 * Usage: node setup-https.js <domain>
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

// Get domain from command line arguments
const domain = process.argv[2];

if (!domain) {
  console.error('Please provide a domain name.');
  console.error('Usage: node setup-https.js <domain>');
  process.exit(1);
}

console.log(`Setting up HTTPS for ${domain}...`);

// Create directory for certificates if it doesn't exist
const certsDir = path.join(__dirname, '../certs');
if (!fs.existsSync(certsDir)) {
  fs.mkdirSync(certsDir, { recursive: true });
}

// Function to prompt user for input
const prompt = (question) => {
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      resolve(answer);
    });
  });
};

// Main setup function
const setupHttps = async () => {
  try {
    console.log('\n1. Checking for certbot...');
    
    try {
      execSync('certbot --version', { stdio: 'inherit' });
      console.log('✅ Certbot is installed.');
    } catch (error) {
      console.log('❌ Certbot is not installed.');
      console.log('\nPlease install certbot first:');
      console.log('- On Ubuntu/Debian: sudo apt-get install certbot');
      console.log('- On CentOS/RHEL: sudo yum install certbot');
      console.log('- On macOS: brew install certbot');
      process.exit(1);
    }
    
    console.log('\n2. Obtaining Let\'s Encrypt certificate...');
    console.log('This will require temporary HTTP access to your server on port 80.');
    
    const email = await prompt('Enter your email address for Let\'s Encrypt notifications: ');
    
    // Create .env file with HTTPS configuration
    const envPath = path.join(__dirname, '../../.env');
    fs.writeFileSync(envPath, `DOMAIN=${domain}\nHTTPS_ENABLED=true\nPORT=443\nHTTP_PORT=80\n`);
    
    console.log('\nRunning certbot to obtain certificate...');
    console.log('Note: This will need sudo access and port 80 must be available.');
    
    const certbotCommand = `sudo certbot certonly --standalone --preferred-challenges http -d ${domain} --email ${email} --agree-tos --non-interactive`;
    console.log(`\nExecuting: ${certbotCommand}`);
    console.log('\nYou may be prompted for your password to run sudo.');
    
    // Show command but don't execute it automatically
    console.log('\n⚠️ Please run the above command manually to obtain your certificate.');
    console.log('After obtaining the certificate, update the paths in your .env file:');
    
    // Add certificate paths to .env
    fs.appendFileSync(envPath, 
`
# After running certbot, update these paths to your actual certificate locations:
SSL_CERT_PATH=/etc/letsencrypt/live/${domain}/fullchain.pem
SSL_KEY_PATH=/etc/letsencrypt/live/${domain}/privkey.pem
`);
    
    console.log('\n3. Setting up auto-renewal...');
    console.log('Add this to your crontab to auto-renew certificates:');
    console.log('0 3 * * * certbot renew --quiet && systemctl restart cashdeskng.service');
    
    console.log('\n4. Creating systemd service file...');
    const serviceContent = `[Unit]
Description=CashdeskNG Server
After=network.target

[Service]
Type=simple
User=www-data
WorkingDirectory=${path.resolve(__dirname, '../..')}
ExecStart=/usr/bin/node server/index.js
Restart=on-failure
Environment=NODE_ENV=production

[Install]
WantedBy=multi-user.target
`;
    
    const serviceFilePath = path.join(__dirname, '../../cashdeskng.service');
    fs.writeFileSync(serviceFilePath, serviceContent);
    
    console.log(`✅ Created systemd service file at ${serviceFilePath}`);
    console.log('To install the service:');
    console.log('1. sudo cp cashdeskng.service /etc/systemd/system/');
    console.log('2. sudo systemctl enable cashdeskng.service');
    console.log('3. sudo systemctl start cashdeskng.service');
    
    console.log('\n✅ HTTPS setup complete!');
    console.log(`Your CashdeskNG instance should be accessible at https://${domain}`);
    console.log('\nMake sure to:');
    console.log('1. Open ports 80 and 443 in your firewall');
    console.log('2. Run the certbot command shown above');
    console.log('3. Update certificate paths in the .env file if needed');
    console.log('4. Install and start the systemd service');
    
  } catch (error) {
    console.error('Error during HTTPS setup:', error.message);
  } finally {
    rl.close();
  }
};

setupHttps();
