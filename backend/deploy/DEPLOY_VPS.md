# Deploying Niramya Hospital to the Hostinger VPS

VPS: `srv752169.hstgr.cloud` · IP `82.25.104.240` · Ubuntu (KVM 1)

This guide installs the app **alongside** whatever already runs on the VPS, using a
dedicated database, a dedicated app user, and backend port **5000** so nothing existing
is disturbed. Run every command as a user with sudo (or root) over SSH.

> ⚠️ DATABASE COMPLETENESS: the repo is missing 9 stored procedures
> (SP_BookIPDAppointment, SP_GetIPDPatientsSearch, SP_GetIPDSlipData,
> SP_GetPatientPaymentSearch, SP_GetReportSearch, SP_GetTestBookedForLab,
> SP_GetTestBookedForRadiology, SP_CreateUser, addPrePayment).
> Prefer a FULL dump from the original working DB:
>   mysqldump -u root -p --routines --triggers --events niramya_hospital_dev > niramya_full.sql
> If you only use deploy_from_repo.sql, login works but IPD/payments/reports/lab lists break.

---

## 0. Connect and see what is already running (don't change it)

    ssh root@82.25.104.240

    # what's listening, so we avoid collisions
    sudo ss -tlnp | grep -E ':80|:443|:3306|:5000' || echo "ports free"
    # is nginx / mysql / node already installed?
    which nginx mysql node pm2 2>/dev/null
    nginx -v 2>&1; node -v 2>&1; mysql --version 2>&1

If a service already exists, SKIP its install step below and just reuse it.

---

## 1. Install what's missing

    sudo apt update
    # Node.js 20 LTS (only if `node -v` was empty or <18)
    curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
    sudo apt install -y nodejs
    sudo npm install -g pm2

    # MySQL (only if not already installed)
    sudo apt install -y mysql-server

    # Nginx (only if not already installed)
    sudo apt install -y nginx

---

## 2. Create the database and a dedicated user (does not touch other DBs)

    sudo mysql

Inside the MySQL prompt (replace the password):

    CREATE DATABASE niramya_hospital CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
    CREATE USER 'niramya_user'@'localhost' IDENTIFIED BY 'CHANGE_ME_STRONG_PASS';
    GRANT ALL PRIVILEGES ON niramya_hospital.* TO 'niramya_user'@'localhost';
    -- stored procedures that run SQL need this once:
    SET GLOBAL log_bin_trust_function_creators = 1;
    FLUSH PRIVILEGES;
    EXIT;

Import the data (see Step 3 for getting the .sql file onto the box):

    # BEST: the full dump from the original DB
    mysql -u niramya_user -p niramya_hospital < niramya_full.sql
    # OR the repo-only file (login works, some features won't)
    mysql -u niramya_user -p niramya_hospital < deploy_from_repo.sql

---

## 3. Get the code onto the VPS

Pick ONE:

    # A) from git (if the repo is pushed somewhere)
    cd /var/www && sudo git clone <YOUR_REPO_URL> niramya && sudo chown -R $USER:$USER niramya

    # B) from your laptop, copy the project up
    #   (run this on your LAPTOP, not the VPS)
    rsync -avz --exclude node_modules --exclude .git \
      /Users/ayushigupta/projects/sprrtechnologies/niramyahospital/ \
      root@82.25.104.240:/var/www/niramya/

The SQL files live at: /var/www/niramya/backend/deploy/

---

## 4. Backend: env + start under PM2 (port 5000)

    cd /var/www/niramya/backend
    npm install --omit=dev

Create `.env`:

    cat > .env <<'EOF'
    NODE_ENV=production
    PORT=5000
    DB_HOST=localhost
    DB_PORT=3306
    DB_USER=niramya_user
    DB_PASSWORD=CHANGE_ME_STRONG_PASS
    DB_NAME=niramya_hospital
    JWT_SECRET=CHANGE_ME_TO_A_LONG_RANDOM_STRING
    EOF

Start it:

    pm2 start src/app.js --name niramya-api
    pm2 save
    pm2 startup        # run the command it prints, so it survives reboot
    pm2 logs niramya-api --lines 20   # should show: Server running ... + MySQL connected

Quick local check (on the VPS):

    curl -s -X POST http://localhost:5000/api/Auth/Authenticate \
      -H 'Content-Type: application/json' \
      -d '{"Username":"adminsprr","Password":"admin@123"}'
    # expect: {"message":"Login successful","token":"..."}

---

## 5. Frontend: point it at the VPS API, build

Decide the public API URL first:
 - with a domain:        https://your-domain.com/api/
 - with the raw IP:      http://82.25.104.240/api/

    cd /var/www/niramya/frontend
    # set the API URL the build will bake in
    echo 'REACT_APP_VITE_PORTAL_API_URL=http://82.25.104.240/api/' > .env
    npm install
    npm run build        # outputs to frontend/build/

---

## 6. Nginx: new server block (does not replace existing sites)

    sudo tee /etc/nginx/sites-available/niramya >/dev/null <<'EOF'
    server {
        listen 80;
        server_name 82.25.104.240;   # or your-domain.com

        root /var/www/niramya/frontend/build;
        index index.html;

        # React SPA
        location / {
            try_files $uri $uri/ /index.html;
        }

        # API -> Node backend on 5000
        location /api/ {
            proxy_pass http://127.0.0.1:5000/api/;
            proxy_http_version 1.1;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
            client_max_body_size 25m;    # file uploads
        }
    }
    EOF

    sudo ln -s /etc/nginx/sites-available/niramya /etc/nginx/sites-enabled/
    sudo nginx -t          # must say "syntax is ok" / "test is successful"
    sudo systemctl reload nginx

> If an existing default site already owns `listen 80` for this IP/domain, change
> `server_name` to your domain (recommended) rather than removing the other site.

---

## 7. Firewall + final check

    sudo ufw allow 80/tcp 2>/dev/null; sudo ufw allow 443/tcp 2>/dev/null

Open in a browser:  http://82.25.104.240/
Log in with: adminsprr / admin@123

---

## 8. (Optional) HTTPS — needs a domain pointed at the IP

    sudo apt install -y certbot python3-certbot-nginx
    sudo certbot --nginx -d your-domain.com
    # then rebuild the frontend with the https API URL:
    #   echo 'REACT_APP_VITE_PORTAL_API_URL=https://your-domain.com/api/' > frontend/.env
    #   npm run build

---

## Updating later

    cd /var/www/niramya && git pull           # or rsync again
    cd backend && npm install --omit=dev && pm2 restart niramya-api
    cd ../frontend && npm install && npm run build && sudo systemctl reload nginx
