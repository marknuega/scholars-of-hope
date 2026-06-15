# 🚀 Deploy Scholars of Hope — Step by Step

Follow these exact steps. Takes about 10 minutes.

---

## STEP 1 — Create a GitHub Repository

1. Go to https://github.com/new
2. Repository name: `scholars-of-hope`
3. Set to **Private** (to protect coordinator PINs)
4. Click **Create repository**

---

## STEP 2 — Push the Code

Open your terminal (Git Bash or VS Code terminal) and run:

```bash
cd scholars-of-hope
git init
git add .
git commit -m "Initial commit — Scholars of Hope"
git branch -M main
git remote add origin https://github.com/YOUR_GITHUB_USERNAME/scholars-of-hope.git
git push -u origin main
```

Replace `YOUR_GITHUB_USERNAME` with your actual GitHub username.

---

## STEP 3 — Get a Free MongoDB Atlas Database

1. Go to https://cloud.mongodb.com
2. Sign up (free) or log in
3. Click **Create a New Project** → name it `scholars-of-hope`
4. Click **Build a Database** → choose **Free (M0)**
5. Choose a region (Singapore is closest to Philippines)
6. Click **Create**
7. Set username & password → **remember these!**
8. Under **Network Access** → click **Add IP Address** → **Allow Access from Anywhere** (0.0.0.0/0)
9. Go to **Database** → click **Connect** → **Drivers** → copy the connection string

It looks like:
```
mongodb+srv://youruser:yourpassword@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
```

Change `?retryWrites` to `/scholars_of_hope?retryWrites`:
```
mongodb+srv://youruser:yourpassword@cluster0.xxxxx.mongodb.net/scholars_of_hope?retryWrites=true&w=majority
```

---

## STEP 4 — Deploy on Render

1. Go to https://render.com → Log in with GitHub
2. Click **New +** → **Web Service**
3. Connect your `scholars-of-hope` GitHub repo
4. Fill in:
   - **Name:** `scholars-of-hope`
   - **Root Directory:** *(leave blank)*
   - **Build Command:** `npm run render-build`
   - **Start Command:** `node server/index.js`
   - **Instance Type:** Free
5. Under **Environment Variables**, add:
   - `MONGODB_URI` → *(paste your MongoDB connection string)*
   - `NODE_ENV` → `production`
   - `PORT` → `5000`
6. Click **Create Web Service**
7. Wait 3-5 minutes for it to build and deploy

Your app will be live at:
```
https://scholars-of-hope.onrender.com
```

---

## STEP 5 — Change the Owner PIN

Open `client/src/App.js`, find line:
```js
const OWNER_PIN = "1234";
```
Change `"1234"` to your own secret PIN, then push:
```bash
git add .
git commit -m "Set owner PIN"
git push
```
Render will auto-redeploy in ~2 minutes.

---

## Future Updates

Whenever you make changes:
```bash
git add .
git commit -m "Your update message"
git push
```
Render auto-deploys every push. ✅
