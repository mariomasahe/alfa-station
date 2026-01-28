"use client"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { QrCode, CreditCard, Gamepad2, ShieldCheck, ArrowRight, Sparkles, Zap } from "lucide-react"
import Link from "next/link"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-black text-white overflow-hidden">
      {/* Animated Background */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-white/5 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-white/3 rounded-full blur-3xl animate-pulse" style={{ animationDelay: "1s" }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-white/2 rounded-full blur-3xl animate-pulse" style={{ animationDelay: "2s" }} />
      </div>

      {/* Hero Section */}
      <div className="relative container mx-auto px-6 py-20">
        <div className="text-center max-w-4xl mx-auto space-y-8">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 acrylic rounded-full border border-white/10">
            <Sparkles className="w-4 h-4" />
            <span className="text-sm text-white/80">Next-Gen Management System</span>
          </div>
          
          {/* Title */}
          <div className="space-y-4">
            <h1 className="text-7xl md:text-8xl font-black tracking-tighter">
              <span className="bg-gradient-to-r from-white via-white/90 to-white/70 bg-clip-text text-transparent">
                ALFA
              </span>
              <br />
              <span className="text-white/40">STATION</span>
            </h1>
            
            <p className="text-xl text-white/60 max-w-2xl mx-auto leading-relaxed">
              PS Rental • Gaming Cafe • Digital Menu
            </p>
          </div>
          
          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
            <Button asChild size="lg" className="bg-white text-black hover:bg-white/90 h-14 px-8 text-base font-semibold">
              <Link href="/menu/table-1" className="gap-2">
                Start Ordering
                <Zap className="w-5 h-5" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="glass border-white/20 hover:bg-white/10 h-14 px-8 text-base bg-transparent">
              <Link href="/cashier">
                Cashier System
              </Link>
            </Button>
          </div>
        </div>
      </div>

      {/* Features Grid */}
      <div className="relative container mx-auto px-6 pb-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Menu QR */}
          <Link href="/menu/table-1">
            <Card className="group glass-strong border-white/10 hover:border-white/30 transition-all duration-300 cursor-pointer h-full">
              <div className="p-8 space-y-4">
                <div className="w-14 h-14 rounded-2xl glass flex items-center justify-center group-hover:scale-110 transition-transform">
                  <QrCode className="w-7 h-7" />
                </div>
                <div>
                  <h3 className="text-xl font-bold mb-2">Digital Menu</h3>
                  <p className="text-sm text-white/60 leading-relaxed">
                    Scan QR code dan pesan dari meja
                  </p>
                </div>
                <div className="flex items-center gap-2 text-sm text-white/40 group-hover:text-white/80 transition-colors">
                  <span>Explore</span>
                  <ArrowRight className="w-4 h-4" />
                </div>
              </div>
            </Card>
          </Link>

          {/* Cashier */}
          <Link href="/cashier">
            <Card className="group glass-strong border-white/10 hover:border-white/30 transition-all duration-300 cursor-pointer h-full">
              <div className="p-8 space-y-4">
                <div className="w-14 h-14 rounded-2xl glass flex items-center justify-center group-hover:scale-110 transition-transform">
                  <CreditCard className="w-7 h-7" />
                </div>
                <div>
                  <h3 className="text-xl font-bold mb-2">Cashier</h3>
                  <p className="text-sm text-white/60 leading-relaxed">
                    Kelola pesanan & pembayaran real-time
                  </p>
                </div>
                <div className="flex items-center gap-2 text-sm text-white/40 group-hover:text-white/80 transition-colors">
                  <span>Open</span>
                  <ArrowRight className="w-4 h-4" />
                </div>
              </div>
            </Card>
          </Link>

          {/* PS Rental */}
          <Link href="/ps-rental">
            <Card className="group glass-strong border-white/10 hover:border-white/30 transition-all duration-300 cursor-pointer h-full">
              <div className="p-8 space-y-4">
                <div className="w-14 h-14 rounded-2xl glass flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Gamepad2 className="w-7 h-7" />
                </div>
                <div>
                  <h3 className="text-xl font-bold mb-2">PS Rental</h3>
                  <p className="text-sm text-white/60 leading-relaxed">
                    Kontrol 13 unit via ESP32 IR Blaster
                  </p>
                </div>
                <div className="flex items-center gap-2 text-sm text-white/40 group-hover:text-white/80 transition-colors">
                  <span>Manage</span>
                  <ArrowRight className="w-4 h-4" />
                </div>
              </div>
            </Card>
          </Link>

          {/* Admin */}
          <Link href="/admin">
            <Card className="group glass-strong border-white/10 hover:border-white/30 transition-all duration-300 cursor-pointer h-full">
              <div className="p-8 space-y-4">
                <div className="w-14 h-14 rounded-2xl glass flex items-center justify-center group-hover:scale-110 transition-transform">
                  <ShieldCheck className="w-7 h-7" />
                </div>
                <div>
                  <h3 className="text-xl font-bold mb-2">Admin</h3>
                  <p className="text-sm text-white/60 leading-relaxed">
                    Laporan keuangan & settings sistem
                  </p>
                </div>
                <div className="flex items-center gap-2 text-sm text-white/40 group-hover:text-white/80 transition-colors">
                  <span>Access</span>
                  <ArrowRight className="w-4 h-4" />
                </div>
              </div>
            </Card>
          </Link>
        </div>
      </div>

      {/* Footer */}
      <div className="relative border-t border-white/10">
        <div className="container mx-auto px-6 py-8 text-center">
          <p className="text-white/40 text-sm">
            © 2026 Alfa Station • Built for the gaming generation
          </p>
        </div>
      </div>
    </div>
  )
}
