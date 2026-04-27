# CashdeskNG (by RaumZeitLabor)

Yet another implementation of a simple user interface to store and remove credit and purchase products in a community space.

### But... Why?

There are excellent projects out there implementing this already. Why not just use those?

* [Strichliste](https://strichliste.org)
* [Fnordcredit](https://fnordcredit.github.io/fnordcredit/)

Well, requirements. Here is a table of features we need/want at RaumZeitLabor vs. which features these three provide:


| Feature                 | Strichliste | fnordcredit | CashdeskNG |
| :------------------------ | ------------- | ------------- | ------------ |
| Barcode scanner support | 🚫          | ✅          | ✅         |
| Avatars                 | 🚫          | ✅          | ✅         |
| Statistics              | ✅          | 🚫          | ✅         |
| Add/Edit Products       | ✅          | 🚫          | ✅         |
| Customizable sounds     | 🚫          | 🚫          | ✅         |


### How?

The front-end uses React 10 and Material-UI v5

The back-end uses ExpressJS and SQLite3

### Quick Start

1. Install dependencies:

   ```bash
   npm install
   ```

2. Initialize the database:

   ```bash
   npm run init-db
   ```

2a. (optional) import old DB from a fnordcredit instance:

   ```bash
   node server/scripts/convert_old_to_cashdeskng.js example.db server/db/data/cashdeskng.db
   ```

3. Start both backend and frontend (development mode):

   ```bash
   npm run dev
   ```

   This will start both the backend server (on port 5001) and the frontend development server (on port 3000).

### Development API Host

By default the frontend talks to the same hostname it was opened from, but on backend port `5001`.

Examples:

```bash
http://localhost:3000              -> http://localhost:5001/api
http://emeril.labor.rzl.so:3000    -> http://emeril.labor.rzl.so:5001/api
http://emeril.local:3000           -> http://emeril.local:5001/api
```

If the frontend should talk to a different backend while running the frontend by itself, set one of these before starting `npm start`:

```bash
REACT_APP_API_URL=http://libella.rzl.so:5001/api npm start
```

or:

```bash
REACT_APP_API_HOST=libella.rzl.so npm start
```

For production, the Express server serves the built frontend and the frontend uses same-origin `/api`.

### Alternative Start Options

- Start only the backend server:

  ```bash
  npm run server
  ```

- Start only the frontend development server:

  ```bash
  npm start
  ```

- For production, build the frontend and then start the server:

  ```bash
  npm run build
  npm run server
  ```
  
  The backend will serve the static frontend files from the build directory.

### HTTPS Deployment

To deploy CashdeskNG with HTTPS using Let's Encrypt certificates:

1. **Prerequisites**:
   - A server with a public domain name pointing to it
   - Node.js and npm installed
   - Root/sudo access to install certbot and configure certificates

2. **Install Certbot**:
   ```bash
   # On Ubuntu/Debian
   sudo apt-get update
   sudo apt-get install certbot
   
   # On CentOS/RHEL
   sudo yum install certbot
   ```

3. **Run the HTTPS setup script**:
   ```bash
   node server/scripts/setup-https.js your-domain.com
   ```
   This script will:
   - Create a `.env` file with HTTPS configuration
   - Guide you through obtaining Let's Encrypt certificates
   - Create a systemd service file for running CashdeskNG as a service

4. **Obtain SSL certificates**:
   ```bash
   sudo certbot certonly --standalone --preferred-challenges http -d your-domain.com --email your-email@example.com --agree-tos --non-interactive
   ```

5. **Create or update your `.env` file**:
   ```
   DOMAIN=your-domain.com
   HTTPS_ENABLED=true
   PORT=443
   HTTP_PORT=80
   SSL_CERT_PATH=/etc/letsencrypt/live/your-domain.com/fullchain.pem
   SSL_KEY_PATH=/etc/letsencrypt/live/your-domain.com/privkey.pem
   ```

6. **Set up as a system service**:
   ```bash
   sudo cp cashdeskng.service /etc/systemd/system/
   sudo systemctl enable cashdeskng.service
   sudo systemctl start cashdeskng.service
   ```

7. **Set up certificate auto-renewal**:
   ```bash
   sudo crontab -e
   ```
   Add this line:
   ```
   0 3 * * * certbot renew --quiet && systemctl restart cashdeskng.service
   ```

8. **Verify deployment**:
   Visit `https://your-domain.com` in your browser to confirm everything is working correctly.

9. **Firewall configuration**:
   Make sure ports 80 (HTTP) and 443 (HTTPS) are open in your firewall:
   ```bash
   # Using ufw (Ubuntu)
   sudo ufw allow 80/tcp
   sudo ufw allow 443/tcp
   
   # Using firewalld (CentOS/RHEL)
   sudo firewall-cmd --permanent --add-service=http
   sudo firewall-cmd --permanent --add-service=https
   sudo firewall-cmd --reload
   ```
