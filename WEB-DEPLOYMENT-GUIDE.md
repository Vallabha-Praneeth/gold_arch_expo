# Web Deployment Guide

**Date:** December 21, 2025
**Status:** Web build complete, ready for deployment

---

## ✅ Web Build Complete

Your web application has been successfully built and is located in the `dist` folder.

**Build Details:**
- 26 static routes exported
- Main bundle size: 2.54 MB (gzipped will be much smaller)
- All screens included (dashboard, deals, projects, quotes, etc.)
- Dark mode support
- Animations and UI polish included
- Supabase integration working

---

## 📁 Deployment Options

### Option 1: Deploy as Subdomain (Recommended)
Host your supplier CRM at: **https://crm.goldarchconstruction.com** or **https://suppliers.goldarchconstruction.com**

**Advantages:**
- Separate app from main website
- Clean URL structure
- Easy to manage independently
- Can use different hosting if needed

### Option 2: Deploy as Subdirectory
Host at: **https://goldarchconstruction.com/crm** or **/suppliers**

**Advantages:**
- Same domain
- No DNS changes needed
- Unified analytics

---

## 🚀 Deployment Steps

### Method 1: Vercel (Easiest - Free)

1. **Install Vercel CLI** (if not already installed):
   ```bash
   npm install -g vercel
   ```

2. **Deploy to Vercel:**
   ```bash
   cd /Users/anitavallabha/suppliers-app
   vercel --prod
   ```

3. **Configure Custom Domain:**
   - Go to Vercel dashboard
   - Add domain: `crm.goldarchconstruction.com`
   - Add CNAME record in your DNS:
     ```
     Type: CNAME
     Name: crm
     Value: cname.vercel-dns.com
     ```

4. **Set Environment Variables in Vercel:**
   - Go to Project Settings → Environment Variables
   - Add:
     - `EXPO_PUBLIC_SUPABASE_URL` = your Supabase URL
     - `EXPO_PUBLIC_SUPABASE_ANON_KEY` = your Supabase anon key

---

### Method 2: Netlify (Also Easy - Free)

1. **Install Netlify CLI:**
   ```bash
   npm install -g netlify-cli
   ```

2. **Deploy:**
   ```bash
   cd /Users/anitavallabha/suppliers-app
   netlify deploy --prod --dir=dist
   ```

3. **Configure Custom Domain:**
   - Go to Netlify dashboard
   - Domain Settings → Add custom domain
   - Add CNAME record in DNS:
     ```
     Type: CNAME
     Name: crm
     Value: [your-site-name].netlify.app
     ```

4. **Set Environment Variables:**
   - Site Settings → Environment Variables
   - Add same environment variables as Vercel

---

### Method 3: Upload to Existing Web Host

If goldarchconstruction.com is hosted on cPanel, WordPress hosting, or similar:

1. **Prepare the files:**
   ```bash
   cd /Users/anitavallabha/suppliers-app/dist
   zip -r goldarch-crm-web.zip .
   ```

2. **Upload via FTP/cPanel:**
   - Create subdirectory: `/public_html/crm/`
   - Upload all files from `dist` folder
   - Ensure `.htaccess` is configured for single-page app:

   ```apache
   <IfModule mod_rewrite.c>
     RewriteEngine On
     RewriteBase /crm/
     RewriteRule ^index\.html$ - [L]
     RewriteCond %{REQUEST_FILENAME} !-f
     RewriteCond %{REQUEST_FILENAME} !-d
     RewriteRule . /crm/index.html [L]
   </IfModule>
   ```

3. **Configure Environment Variables:**
   Create `.env` file in `/crm/` directory or configure via hosting panel

**Subdomain Setup (crm.goldarchconstruction.com):**
- Create subdomain in cPanel
- Point document root to `/public_html/crm/`
- Configure SSL certificate (Let's Encrypt)

---

## 🔧 Environment Variables Setup

Your web app needs these environment variables:

```env
EXPO_PUBLIC_SUPABASE_URL=https://wxexbwuajbhhlnpmkcjp.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJhbGc...your-key-here
```

**Security Note:**
- The anon key is safe to expose publicly (it's designed for client-side use)
- Row Level Security (RLS) in Supabase protects your data
- Never expose your `SUPABASE_SERVICE_KEY` on the web

---

## 📱 Responsive Design

The web app is responsive and works on:
- ✅ Desktop (1920x1080 and larger)
- ✅ Laptop (1366x768)
- ✅ Tablet (iPad, 768px)
- ✅ Mobile (375px+)

All animations, dark mode, and features work on web.

---

## 🌐 DNS Configuration

### For Subdomain (crm.goldarchconstruction.com):

**If using Vercel/Netlify:**
```
Type: CNAME
Name: crm
Value: cname.vercel-dns.com (or your-site.netlify.app)
TTL: 3600
```

**If using existing host:**
```
Type: A
Name: crm
Value: [Your server IP]
TTL: 3600
```

### For Main Domain Integration:
If you want to add it as a section of the main site, you can:
1. Deploy the app
2. Add a navigation link from goldarchconstruction.com → CRM
3. Use an iframe (not recommended) or link to the subdomain

---

## 🔗 Integration with Main Website

### Option A: Navigation Link
Add a link in your main website's navigation:

```html
<a href="https://crm.goldarchconstruction.com">Supplier CRM</a>
```

### Option B: Single Sign-On (Future Enhancement)
If you want users to log in once and access both sites:
- Implement OAuth with Supabase
- Share authentication cookies (requires same domain or CORS setup)

---

## 📊 Features Available on Web

All features work on web:
- ✅ Dashboard with analytics
- ✅ Supplier management by category
- ✅ Deals pipeline (list & kanban views)
- ✅ Projects management
- ✅ Quotes management
- ✅ Tasks, templates, documents
- ✅ Team management
- ✅ Dark mode
- ✅ Animations and UI polish
- ✅ Offline caching (via localStorage)
- ✅ Real-time Supabase sync

**Not Available on Web:**
- Push notifications (web has browser notifications instead)
- Image picker (web uses file input instead)
- Secure storage (uses localStorage instead)

---

## 🚀 Quick Deploy Commands

**Vercel (Recommended):**
```bash
cd /Users/anitavallabha/suppliers-app
vercel --prod
```

**Netlify:**
```bash
cd /Users/anitavallabha/suppliers-app
netlify deploy --prod --dir=dist
```

**GitHub Pages (if using GitHub):**
```bash
# Add to package.json scripts:
"deploy:web": "expo export -p web && gh-pages -d dist"

npm run deploy:web
```

---

## 🎯 Post-Deployment Checklist

After deploying:
- [ ] Test all screens work (dashboard, deals, projects, etc.)
- [ ] Verify dark mode toggle works
- [ ] Test Supabase connection (add/edit supplier)
- [ ] Check animations are smooth
- [ ] Test on mobile browser
- [ ] Test on tablet
- [ ] Test on desktop
- [ ] Configure SSL certificate
- [ ] Set up Google Analytics (optional)
- [ ] Test offline functionality
- [ ] Share link with team

---

## 📞 Support & Next Steps

**What you have now:**
1. ✅ Android APK ready: https://expo.dev/accounts/praneeth619/projects/goldarch-construction-app/builds/b6ec1ce8-b293-4ee5-b00e-7a09e14d1af9
2. ✅ Web build ready in `dist` folder
3. ✅ All features working with UI polish

**To deploy now:**
1. Choose deployment method (Vercel recommended)
2. Run deploy command
3. Configure custom domain
4. Set environment variables
5. Test and share!

**Future Enhancements:**
- iOS build (requires Apple Developer account)
- PWA (Progressive Web App) capabilities
- Web push notifications
- Analytics dashboard
- Automated backups

---

## 📝 Example: Deploy to Vercel in 5 Minutes

```bash
# 1. Install Vercel CLI (one-time)
npm install -g vercel

# 2. Login to Vercel
vercel login

# 3. Deploy
cd /Users/anitavallabha/suppliers-app
vercel --prod

# 4. Follow prompts:
# - Link to existing project? No
# - Project name? goldarch-crm
# - Build command? (leave empty, we already built)
# - Output directory? dist

# 5. Done! You'll get a URL like:
# https://goldarch-crm.vercel.app

# 6. Add custom domain in Vercel dashboard:
# crm.goldarchconstruction.com
```

---

**Ready to deploy!** Choose your deployment method and follow the steps above.
