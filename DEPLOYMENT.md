# Panduan Deployment Alfa Station

## 🚀 Quick Deploy

### Deploy ke Vercel (Recommended)

1. **Push ke GitHub**
   ```bash
   git add .
   git commit -m "Initial commit"
   git push origin main
   ```

2. **Import ke Vercel**
   - Buka [vercel.com](https://vercel.com)
   - Click "New Project"
   - Import repository GitHub
   - Vercel akan auto-detect Next.js
   - Click "Deploy"

3. **Done!** 
   - Aplikasi akan live dalam 2-3 menit
   - URL otomatis: `https://alfa-station-xxx.vercel.app`

### Deploy ke Netlify

1. **Push ke GitHub** (sama seperti di atas)

2. **Import ke Netlify**
   - Buka [netlify.com](https://netlify.com)
   - Click "Add new site" → "Import an existing project"
   - Connect GitHub repository
   - Build settings sudah auto-detect dari `netlify.toml`
   - Click "Deploy site"

3. **Done!**
   - Aplikasi akan live dalam 3-5 menit
   - URL otomatis: `https://alfa-station-xxx.netlify.app`

## 🔧 Build Settings

### Vercel

Konfigurasi sudah ada di `vercel.json`:

```json
{
  "buildCommand": "npm run build",
  "devCommand": "npm run dev",
  "installCommand": "npm install --legacy-peer-deps",
  "framework": "nextjs"
}
```

### Netlify

Konfigurasi sudah ada di `netlify.toml`:

```toml
[build]
  command = "npm run build"
  publish = ".next"

[build.environment]
  NODE_VERSION = "20"
  NPM_FLAGS = "--legacy-peer-deps"
```

## 📦 Manual Build

```bash
# Install dependencies
npm install

# Build untuk production
npm run build

# Test production build locally
npm start
```

## 🔍 Troubleshooting

### Error: Module not found

**Solusi:**
```bash
# Hapus node_modules dan reinstall
rm -rf node_modules package-lock.json
npm install
```

### Build gagal di Vercel/Netlify

**Solusi:**

1. **Clear build cache**
   - Vercel: Settings → Clear Cache
   - Netlify: Deploys → Trigger deploy → Clear cache and deploy

2. **Check Node version**
   - Pastikan menggunakan Node 18 atau 20
   - Set di dashboard: Settings → Environment → Node version

3. **Check environment variables**
   - Pastikan tidak ada env vars yang required
   - Aplikasi ini tidak memerlukan env vars

### TypeScript errors

**Solusi:**
```bash
# Check errors locally
npm run build

# Jika ada error, fix dulu sebelum deploy
```

### Deployment timeout

**Solusi:**
- Build timeout biasanya di Netlify (15 menit limit)
- Vercel memiliki limit lebih besar (45 menit untuk hobby)
- Jika timeout, coba deploy ke Vercel

## 🌐 Custom Domain

### Vercel

1. Buka Settings → Domains
2. Add domain
3. Configure DNS sesuai instruksi
4. Done!

### Netlify

1. Buka Site settings → Domain management
2. Add custom domain
3. Configure DNS sesuai instruksi
4. SSL otomatis di-provision

## 🔐 Environment Variables

Aplikasi ini menggunakan localStorage dan tidak memerlukan environment variables untuk production.

Jika di masa depan memerlukan env vars:

### Vercel
```bash
# Settings → Environment Variables
NEXT_PUBLIC_API_URL=https://api.example.com
```

### Netlify
```bash
# Site settings → Environment variables
NEXT_PUBLIC_API_URL=https://api.example.com
```

## 📊 Analytics

Vercel Analytics sudah terintegrasi otomatis jika deploy di Vercel:

```tsx
// app/layout.tsx
import { Analytics } from '@vercel/analytics/react'

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  )
}
```

## 🔄 Auto Deploy

Kedua platform support auto-deploy dari GitHub:

- **Vercel**: Auto-deploy setiap push ke branch `main`
- **Netlify**: Auto-deploy setiap push ke branch `main`

Untuk disable:
- Vercel: Settings → Git → Auto Deploy
- Netlify: Site settings → Build & deploy → Deploy contexts

## 💾 Data Persistence

Aplikasi menggunakan **localStorage** untuk data persistence:

- ✅ Data tersimpan di browser user
- ✅ Tidak perlu database setup
- ✅ Privacy-friendly (data di client)
- ⚠️ Data hilang jika clear browser data
- ⚠️ Data tidak sync antar device

Untuk multi-device sync, pertimbangkan integrasi database:
- Supabase
- Firebase
- MongoDB Atlas
- PlanetScale

## 🚨 Error Monitoring

Untuk production monitoring, pertimbangkan:

- **Sentry** - Error tracking
- **LogRocket** - Session replay
- **Vercel Analytics** - Performance monitoring

## 📱 Progressive Web App (PWA)

Untuk enable PWA:

```bash
npm install next-pwa
```

```js
// next.config.mjs
import withPWA from 'next-pwa'

export default withPWA({
  dest: 'public',
  disable: process.env.NODE_ENV === 'development'
})
```

## 🎯 Performance Tips

1. **Enable Vercel Speed Insights**
   ```tsx
   import { SpeedInsights } from '@vercel/speed-insights/next'
   ```

2. **Optimize images**
   - Images sudah unoptimized (untuk static export)
   - Untuk production, gunakan Next.js Image optimization

3. **Enable compression**
   - Sudah enabled di `next.config.mjs`
   - Gzip compression otomatis

## 📞 Support

Jika ada masalah deployment:

1. Check build logs di dashboard
2. Baca error message dengan teliti
3. Google error message spesifik
4. Contact support platform jika persistent

---

**Happy Deploying! 🚀**
