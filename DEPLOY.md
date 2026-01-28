# Deploy ke Vercel

Panduan lengkap untuk deploy Alfa Station ke Vercel.

## Prerequisites

- Akun GitHub
- Akun Vercel (gratis)
- Node.js 18+ (untuk testing lokal)

## Langkah Deploy

### 1. Push ke GitHub

```bash
# Initialize git jika belum
git init
git add .
git commit -m "Initial commit - Alfa Station v2"

# Create repo baru di GitHub lalu push
git remote add origin https://github.com/username/alfa-station.git
git branch -M main
git push -u origin main
```

### 2. Deploy ke Vercel

**Option A: Via Dashboard (Recommended)**

1. Buka [Vercel Dashboard](https://vercel.com/dashboard)
2. Klik "Add New Project"
3. Import repository GitHub Anda
4. Vercel akan auto-detect Next.js settings
5. Klik "Deploy"

**Option B: Via CLI**

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Deploy production
vercel --prod
```

### 3. Selesai!

Aplikasi akan live di: `https://your-project.vercel.app`

## Konfigurasi Build

File `vercel.json` sudah dikonfigurasi:
- Build command: `npm run build`
- Framework: Next.js 16
- Region: Singapore (sin1)

## Environment Variables

Tidak ada environment variables yang diperlukan untuk setup dasar.
Semua data disimpan di localStorage browser.

## Custom Domain (Opsional)

1. Di Vercel Dashboard → Settings → Domains
2. Tambah domain Anda
3. Update DNS sesuai instruksi

## Troubleshooting

### Build Error

```bash
# Test build lokal
npm run build

# Check error di terminal
# Perbaiki error lalu commit & push lagi
```

### Runtime Error

- Buka browser console (F12)
- Check error messages
- localStorage harus enabled di browser

## Features

✅ Menu Digital QR Code
✅ Sistem Kasir
✅ PS Rental dengan ESP32 Control
✅ Laporan Keuangan
✅ Admin Panel
✅ Auto Print Receipt
✅ Real-time Notifications

## Tech Stack

- Next.js 16 (App Router)
- React 19
- TypeScript
- Tailwind CSS v4
- Radix UI Components
- Framer Motion
- Recharts

## Support

Jika ada masalah deployment, cek:
- [Vercel Documentation](https://vercel.com/docs)
- [Next.js Deployment](https://nextjs.org/docs/deployment)

---

Built with ❤️ for Indonesian warnet & cafe owners
