Error: @supabase/ssr: Your project's URL and API key are required to create a Supabase client!# Deploying Bookify to Vercel - Complete Guide

## Step 1: Initialize Git Repository

1. Open PowerShell in your project directory `c:\bookify\bookify-web`
2. Run these commands:

```powershell
git init
git add .
git commit -m "Initial commit - Bookify app ready for deployment"
```

## Step 2: Push to GitHub

1. Go to [GitHub.com](https://github.com) and create a **new repository** called `bookify`
2. **DO NOT** initialize with README, .gitignore, or license (we already have these)
3. Copy the commands GitHub shows you, which will look like:

```powershell
git remote add origin https://github.com/dtom4785-cloud/Bookify-V1.git
git branch -M main
git push -u origin main
```

## Step 3: Deploy to Vercel

### Option A: Using Vercel Dashboard (Recommended)

1. Go to [vercel.com](https://vercel.com) and sign in (or create account)
2. Click **"Add New Project"**
3. Click **"Import Git Repository"**
4. Select your `bookify` repository from GitHub
5. Vercel will auto-detect it's a Next.js app ✅

### Configure Project Settings:

- **Framework Preset**: Next.js (auto-detected)
- **Root Directory**: `./` (leave as default)
- **Build Command**: `npm run build` (auto-detected)
- **Output Directory**: `.next` (auto-detected)

### Step 4: Add Environment Variables

⚠️ **CRITICAL**: Click "Environment Variables" and add these from your `.env.local` file:

```
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url_here
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key_here

SHOPIFY_API_KEY=your_shopify_api_key_here
SHOPIFY_API_SECRET=your_shopify_api_secret_here
NEXT_PUBLIC_APP_URL=https://your-app-name.vercel.app

GEMINI_API_KEY=your_gemini_api_key_here
OPENROUTER_API_KEY=your_openrouter_api_key_here
OPENAI_API_KEY=your_openai_api_key_here
```

**Important Notes:**
- Copy these values from your local `.env.local` file
- Add these to **Production**, **Preview**, and **Development** environments
- Update `NEXT_PUBLIC_APP_URL` after deployment with your actual Vercel URL

### Step 5: Deploy!

1. Click **"Deploy"**
2. Wait 2-3 minutes for build to complete ⏳
3. Vercel will give you a live URL like `https://bookify-xyz.vercel.app`

## Step 6: Post-Deployment Setup

### Update Supabase Allowed URLs:
1. Go to your [Supabase Dashboard](https://supabase.com/dashboard)
2. Navigate to **Authentication** → **URL Configuration**
3. Add your Vercel URL to:
   - **Site URL**: `https://your-app-name.vercel.app`
   - **Redirect URLs**:
     - `https://your-app-name.vercel.app/**` (Wildcard coverage)
     - `https://your-app-name.vercel.app/auth/callback` (Explicit Auth Callback)

### Update Shopify App URLs (if using Shopify):
1. Go to Shopify Partners Dashboard -> Apps -> [Your App] -> Configuration
2. Update **App URL**: `https://your-app-name.vercel.app`
3. Update **Allowed Redirection URL(s)**: 
   - `https://your-app-name.vercel.app/api/shopify/callback`
   - `https://your-app-name.vercel.app/api/auth/callback` (if using NextAuth)

## Step 7: Test Your Deployment

Visit your live URL and test:
- ✅ Login/Authentication
- ✅ Dashboard loads
- ✅ AI Chatbot works
- ✅ Transactions can be created
- ✅ Shopify integration (if connected)

## Troubleshooting

### Build Fails?
- Check build logs in Vercel dashboard
- Common issues:
  - Missing environment variables
  - TypeScript errors
  - Missing dependencies

### Database Connection Issues?
- Verify `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- Check Supabase project is active
- Verify network policies allow Vercel IPs

### AI Features Not Working?
- Verify API keys are added to environment variables
- Check API key quotas haven't been exceeded

## Continuous Deployment

✨ **Automatic Deployments**: Every time you push to `main` branch, Vercel will auto-deploy!

```powershell
# Make changes to your code
git add .
git commit -m "Add new feature"
git push
# Vercel automatically deploys! 🚀
```

## Custom Domain (Optional)

1. Go to your project in Vercel
2. Click **Settings** → **Domains**
3. Add your custom domain (e.g., `bookify.app`)
4. Follow DNS instructions

---

## Quick Commands Summary

```powershell
# Initial setup
cd c:\bookify\bookify-web
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/YOUR_USERNAME/bookify.git
git push -u origin main

# Future updates
git add .
git commit -m "Update message"
git push
```

**🎉 You're ready to deploy!**
