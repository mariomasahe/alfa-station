# 🚀 Quick Start - Alfa Station

## 1. Clone & Install (2 menit)

```bash
# Clone repository
git clone https://github.com/yourusername/alfa-station.git
cd alfa-station

# Install dependencies
npm install

# Start development server
npm run dev
```

**Buka browser:** `http://localhost:3000`

## 2. Explore Aplikasi (5 menit)

### Homepage (`/`)
- Overview semua fitur
- Link ke semua modul

### Menu Ordering (`/menu/1`)
- QR code menu untuk customer
- Pilih menu, add to cart, checkout
- Test dengan meja 1-13

### Kasir Dashboard (`/cashier`)
- Monitor semua pesanan real-time
- Update status order
- Manage PS rental (13 units)
- Kelola menu items

### Admin Panel (`/admin`)
- Tab: Finance, Menu, PS Rental, QR Generator, Settings
- Default password: `admin123`

## 3. Deploy ke Production (3 menit)

### Option A: Vercel (Recommended)

```bash
# Login ke Vercel
npm i -g vercel
vercel login

# Deploy
vercel

# Follow prompts
```

**Atau 1-click deploy:**
1. Push ke GitHub
2. Buka [vercel.com/new](https://vercel.com/new)
3. Import repository
4. Click Deploy
5. Done! ✅

### Option B: Netlify

```bash
# Login ke Netlify
npm i -g netlify-cli
netlify login

# Deploy
netlify deploy --prod

# Follow prompts
```

**Atau via dashboard:**
1. Push ke GitHub
2. Buka [app.netlify.com](https://app.netlify.com)
3. Add new site → Import from Git
4. Click Deploy
5. Done! ✅

## 4. Setup Data (2 menit)

### Default Data
Aplikasi sudah include sample data:
- ✅ 13 menu items
- ✅ 13 PS units
- ✅ 3 rental packages

### Customize
1. Buka `/cashier` → Tab "Kelola Menu"
2. Edit/hapus/tambah menu
3. Upload gambar (optional)
4. Set varian (size, level, dll)

## 5. Generate QR Codes (1 menit)

1. Buka `/admin` → Login (`admin123`)
2. Tab "Generator QR"
3. Pilih jumlah meja (default: 13)
4. Click "Generate QR Codes"
5. Download & print
6. Pasang di setiap meja

## Common Tasks

### Update Menu

```
1. /cashier → Tab "Kelola Menu"
2. Click menu item
3. Edit details
4. Save
```

### View Reports

```
1. /admin → Tab "Finance"
2. Select date range
3. View revenue breakdown
4. Export (optional)
```

### Control PS Unit

```
1. /cashier → Tab "PS Rental"
2. Select unit
3. Choose package
4. Enter customer name
5. Start rental
```

### Clear Data

```
1. /cashier → Click "Clear"
2. Confirm (revenue tetap aman)
3. Order history cleared
```

## Troubleshooting

### Port already in use

```bash
# Kill process on port 3000
npx kill-port 3000

# Or use different port
npm run dev -- -p 3001
```

### Build errors

```bash
# Clear cache
rm -rf .next node_modules
npm install
npm run build
```

### Data tidak muncul

- Data tersimpan di localStorage
- Clear browser cache → data hilang
- Use Incognito untuk fresh start

## Next Steps

- [ ] Customize menu items
- [ ] Generate QR codes
- [ ] Test order flow
- [ ] Deploy to production
- [ ] Share URL dengan team
- [ ] Setup custom domain (optional)

## Resources

- 📖 [Full Documentation](./README.md)
- 🚀 [Deployment Guide](./DEPLOYMENT.md)
- 🔧 [Troubleshooting](./DEPLOYMENT.md#troubleshooting)

---

**Need help?** Open an issue di GitHub atau contact support team.
