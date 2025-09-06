# Render Deployment Guide for Supabase Proxy

## Prerequisites
- GitHub account
- Render account (free tier available)
- Your Supabase project URL and API key

## Step-by-Step Deployment

### 1. Push to GitHub
```bash
# If not already in git
git init
git add .
git commit -m "Add Supabase proxy server"
git branch -M main
git remote add origin https://github.com/yourusername/your-repo.git
git push -u origin main
```

### 2. Deploy on Render

1. **Go to Render Dashboard**
   - Visit [render.com](https://render.com)
   - Sign up/Login with GitHub

2. **Create New Web Service**
   - Click "New +" → "Web Service"
   - Connect your GitHub repository
   - Select the repository with the proxy code

3. **Configure the Service**
   - **Name**: `supabase-proxy` (or any name you prefer)
   - **Environment**: `Node`
   - **Region**: Choose closest to your users (e.g., Singapore for UAE)
   - **Branch**: `main`
   - **Root Directory**: `supabase-proxy` (if proxy is in subfolder)
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`

4. **Set Environment Variables**
   - Go to "Environment" tab
   - Add these variables:
     - `SUPABASE_URL`: `https://your-project-id.supabase.co`
     - `NODE_ENV`: `production`
     - `PORT`: `10000` (Render sets this automatically)

5. **Deploy**
   - Click "Create Web Service"
   - Wait for deployment to complete (2-3 minutes)

### 3. Get Your Proxy URL

After deployment, you'll get a URL like:
```
https://supabase-proxy-xyz.onrender.com
```

Your proxy endpoint will be:
```
https://supabase-proxy-xyz.onrender.com/supabase
```

### 4. Update Your App Configuration

In your main app's `.env.local`, add:
```env
NEXT_PUBLIC_SUPABASE_PROXY_URL=https://supabase-proxy-xyz.onrender.com/supabase
```

### 5. Test the Proxy

Visit these URLs to test:
- Health check: `https://supabase-proxy-xyz.onrender.com/health`
- Proxy info: `https://supabase-proxy-xyz.onrender.com/`

## Render-Specific Notes

### Free Tier Limitations
- Service sleeps after 15 minutes of inactivity
- Cold start takes ~30 seconds
- 750 hours/month free

### Upgrading to Paid Plan
- No cold starts
- Better performance
- Custom domains
- More resources

### Custom Domain (Optional)
1. Go to your service settings
2. Click "Custom Domains"
3. Add your domain
4. Update DNS records as instructed

## Troubleshooting

### Common Issues
1. **Build fails**: Check Node.js version (should be 18+)
2. **Service won't start**: Verify environment variables
3. **CORS errors**: Check if CORS is properly configured
4. **Cold starts**: Normal on free tier, consider upgrading

### Monitoring
- Check Render dashboard for logs
- Monitor service health
- Set up alerts if needed

## Security Considerations
- Keep your Supabase URL secure
- Monitor proxy usage
- Consider adding rate limiting
- Regular security updates
