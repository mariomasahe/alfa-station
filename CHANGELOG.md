# Changelog

All notable changes to Alfa Station will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2024-01-27

### Added
- Initial release of Alfa Station
- QR code-based food ordering system
- PS Rental management with 13 units
- ESP32 IR Blaster integration
- Cashier system with real-time order tracking
- Admin panel with financial reports
- Menu management with unlimited variants
- Separate authentication for Admin and Finance
- Daily revenue auto-reset at midnight
- Order history with clear function
- Custom notification sound upload
- QR code generator for tables
- Image upload with Google Drive support
- Responsive dark theme UI

### Features

#### Food Ordering
- Digital menu accessible via QR code per table
- Category filtering (Makanan, Minuman, Snack, Dessert)
- Shopping cart with real-time updates
- Order tracking from kitchen to delivery
- Notification popup for new orders with custom sound

#### PS Rental
- 13 PlayStation units management
- Power control via ESP32 IR Blaster
- Custom rental packages (duration & pricing)
- Customer tracking per unit
- Timer countdown display
- Revenue tracking per rental

#### Cashier System
- Real-time order monitoring
- Order status workflow (Menunggu → Diproses → Siap → Selesai)
- Today's revenue display
- Clear order history (preserves today's revenue)
- Integrated PS Rental controls
- Menu management access

#### Admin Panel
- Financial reports (daily, monthly, yearly)
- Interactive revenue charts
- Menu CRUD operations
- Variant management (rasa, ukuran, etc)
- ESP32 configuration per unit
- QR code generator
- System settings
- Separate admin authentication

#### Technical
- LocalStorage-based data persistence
- Auto-cleanup at midnight
- TypeScript for type safety
- Next.js 16 with App Router
- Tailwind CSS v4
- Shadcn/ui components
- Vercel-ready deployment

### Security
- Role-based authentication (Admin & Finance)
- Toggle-able login system
- Mock auth for development
- Supabase integration ready

## [Unreleased]

### Planned
- Supabase database integration
- Real-time sync across devices
- Mobile app for cashier
- Thermal printer support
- Payment gateway integration
- Customer loyalty program
- Multi-tenant support
- Inventory management

---

## Version History

- **1.0.0** - Initial public release with core features
