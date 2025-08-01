# 🚨 IMPORTANT: Supabase Redirect URL Configuration

## Issue: Localhost Redirect Problem

Your users are being redirected to localhost:3000 because your Supabase project is configured for local development.

## 🔧 Fix Steps for YOUR SPECIFIC WEBSITE:

### 1. Update Supabase Dashboard Settings

Go to your Supabase Dashboard:

1. **Project Settings** → **Authentication** → **URL Configuration**
2. **Site URL**: Change from `http://localhost:3000` to `https://notes-nwcb5jtnw-muhmmadtalhas-projects.vercel.app`
3. **Redirect URLs**: Add both:
   - `https://notes-nwcb5jtnw-muhmmadtalhas-projects.vercel.app/dashboard`
   - `http://localhost:3001/dashboard` (for local development)

### 2. Email Template Settings

In **Authentication** → **Email Templates**:

- Update all email templates to use `{{ .SiteURL }}` instead of hardcoded localhost URLs

### 3. Environment Variables on Vercel

Make sure your Vercel deployment has:

- `NEXT_PUBLIC_SUPABASE_URL` = your Supabase project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` = your Supabase anon key

## 🎯 What This Fixes:

- ✅ Email confirmation links point to your live site
- ✅ Authentication redirects work on production
- ✅ Magic links work on both local and production
- ✅ Sign-up popup shows correctly on Vercel

## 📋 Quick Checklist:

- [ ] Update Site URL in Supabase Dashboard
- [ ] Add redirect URLs for both production and development
- [ ] Verify environment variables on Vercel
- [ ] Test sign-up flow on your live site
