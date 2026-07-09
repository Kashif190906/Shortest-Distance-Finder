# OptiRoute AI - Render Deployment Guide

## Quick Deploy (5 Minutes)

Your code is now on GitHub and ready to deploy!

### Step 1: Deploy Backend on Render

1. Go to **[Render Dashboard](https://dashboard.render.com)**
2. Click **"New +"** → **"Blueprint"**
3. Connect your GitHub repository: `Kashif190906/Shortest-Distance-Finder`
4. Render will automatically detect `render.yaml` and configure:
   - Service Name: `optiroute-backend`
   - Runtime: Node
   - Build Command: `npm install`
   - Start Command: `npm start`
   - Port: 5000

5. Click **"Apply"**
6. Wait 5-10 minutes for deployment
7. **Copy your backend URL**: `https://optiroute-backend-xxxx.onrender.com`

### Step 2: Update Frontend with Backend URL

Once backend is deployed, update `frontend/app.js`:

Find line ~27 and update:
```javascript
const BACKEND_URL = window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1" 
    ? "http://localhost:5000" 
    : "https://optiroute-backend-xxxx.onrender.com"; // Replace with your actual URL
```

Then commit and push:
```bash
git add frontend/app.js
git commit -m "Update backend URL for production"
git push origin main
```

### Step 3: Deploy Frontend as Static Site

1. In Render Dashboard, click **"New +"** → **"Static Site"**
2. Connect the same repository
3. Configure:
   - Name: `optiroute-frontend`
   - Root Directory: `frontend`
   - Build Command: (leave empty)
   - Publish Directory: `.`
4. Click **"Create Static Site"**
5. Wait 2-3 minutes

### Step 4: Test Your App

**Backend Health Check:**
```
https://your-backend-url.onrender.com/api/health
```

**Frontend App:**
```
https://optiroute-frontend-xxxx.onrender.com
```

Verify:
- ✅ Status shows "Backend: Connected"
- ✅ Graph visualizer works
- ✅ Map loads correctly

---

## Repository Info

- **GitHub**: https://github.com/Kashif190906/Shortest-Distance-Finder
- **Branch**: main
- **Files**: Clean codebase with only essential files

---

## Troubleshooting

**Backend not responding:**
- Check Render logs in dashboard
- Verify all dependencies installed
- Ensure port 5000 is configured

**Frontend can't connect:**
- Verify backend URL in `frontend/app.js`
- Check CORS is enabled (already configured)
- Clear browser cache

**Free tier cold starts:**
- First request after 15 min takes 30-60s
- Subsequent requests are fast
- Upgrade to paid tier ($7/mo) for always-on

---

## Your Deployment URLs

After deployment, save these URLs:

- **Backend API**: `https://optiroute-backend-xxxx.onrender.com`
- **Frontend App**: `https://optiroute-frontend-xxxx.onrender.com`
- **Health Check**: `https://optiroute-backend-xxxx.onrender.com/api/health`
- **GitHub Repo**: `https://github.com/Kashif190906/Shortest-Distance-Finder`

---

**Total Time**: ~10-15 minutes
**Cost**: Free (750 hours/month)

🎉 Your OptiRoute AI will be live!
