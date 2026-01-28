# ✅ Pre-Deployment Checklist

Gunakan checklist ini sebelum deploy ke production.

## 🔍 Local Testing

- [ ] `npm install` berjalan tanpa error
- [ ] `npm run dev` berjalan tanpa error
- [ ] `npm run build` berhasil (no TypeScript/ESLint errors)
- [ ] `npm start` menjalankan production build
- [ ] Test semua halaman utama:
  - [ ] Homepage (`/`)
  - [ ] Menu ordering (`/menu/1`)
  - [ ] Kasir (`/cashier`)
  - [ ] Admin (`/admin`)
  - [ ] Finance (`/finance`)
  - [ ] PS Rental flow

## 📦 Code Quality

- [ ] No console errors di browser
- [ ] No TypeScript errors (`npm run build`)
- [ ] No ESLint warnings
- [ ] Images optimized
- [ ] Unused dependencies removed
- [ ] .env.example updated (jika ada env vars)

## 🔐 Security

- [ ] Admin password diubah dari default
- [ ] Finance password diubah dari default
- [ ] No API keys exposed di client code
- [ ] CORS configured properly (jika pakai external API)

## 📱 Responsive Design

- [ ] Mobile view (375px)
- [ ] Tablet view (768px)
- [ ] Desktop view (1024px+)
- [ ] Navigation works di semua device
- [ ] Forms accessible di mobile

## 🎯 Features Testing

### Menu Ordering
- [ ] QR code berfungsi untuk semua meja
- [ ] Add to cart works
- [ ] Variant selection works
- [ ] Checkout mengirim order ke kasir
- [ ] Empty state handled

### Kasir Dashboard
- [ ] Notifikasi order baru muncul
- [ ] Status update berfungsi
- [ ] PS rental start/stop works
- [ ] Menu management CRUD works
- [ ] Clear history works (revenue tetap aman)

### Admin Panel
- [ ] Login authentication works
- [ ] Financial reports show correct data
- [ ] QR generator downloads properly
- [ ] Settings save correctly
- [ ] All tabs accessible

### PS Rental
- [ ] Timer countdown accurate
- [ ] Package selection works
- [ ] Revenue tracking correct
- [ ] Auto-stop on time end
- [ ] Multiple units simultaneously

## 🚀 Deployment Config

- [ ] `package.json` version updated
- [ ] `next.config.mjs` optimized
- [ ] `vercel.json` or `netlify.toml` present
- [ ] `.gitignore` includes:
  - [ ] `/node_modules`
  - [ ] `/.next`
  - [ ] `/out`
  - [ ] `.env*.local`
  - [ ] `.vercel`
- [ ] README.md updated

## 📊 Performance

- [ ] Lighthouse score:
  - [ ] Performance > 90
  - [ ] Accessibility > 90
  - [ ] Best Practices > 90
  - [ ] SEO > 90
- [ ] First Contentful Paint < 2s
- [ ] Time to Interactive < 5s
- [ ] No layout shift (CLS < 0.1)

## 🌐 Domain & URLs

- [ ] Production URL determined
- [ ] Custom domain ready (optional)
- [ ] SSL certificate akan auto-provision
- [ ] QR codes akan di-regenerate dengan production URL

## 📄 Documentation

- [ ] README.md complete
- [ ] DEPLOYMENT.md reviewed
- [ ] QUICKSTART.md accurate
- [ ] Environment variables documented
- [ ] API endpoints documented (jika ada)

## 🔄 CI/CD

- [ ] GitHub Actions configured (optional)
- [ ] Auto-deploy enabled
- [ ] Preview deployments enabled
- [ ] Branch protection rules (optional)

## 📱 Post-Deployment

Setelah deploy, verify:

- [ ] Homepage loads
- [ ] All routes accessible
- [ ] Images load correctly
- [ ] Forms submit properly
- [ ] LocalStorage working
- [ ] Notifikasi muncul
- [ ] QR codes scan ke correct URL
- [ ] Performance acceptable
- [ ] No console errors

## 🆘 Rollback Plan

Jika deployment gagal:

1. [ ] Revert ke previous version di platform
2. [ ] Check deployment logs
3. [ ] Fix errors locally
4. [ ] Test dengan checklist ini
5. [ ] Deploy ulang

## 📞 Support Contacts

- **Platform Support**: 
  - Vercel: https://vercel.com/support
  - Netlify: https://www.netlify.com/support
- **Project Issues**: [GitHub Issues](../../issues)
- **Team Contact**: [Your contact info]

---

## Quick Commands

```bash
# Local testing
npm install
npm run dev
npm run build
npm start

# Deployment
vercel         # Deploy to Vercel
netlify deploy # Deploy to Netlify

# Lighthouse test
npx lighthouse http://localhost:3000 --view
```

---

**Ready to deploy?** Follow [DEPLOYMENT.md](./DEPLOYMENT.md) guide.

Last updated: 2025-01-28
