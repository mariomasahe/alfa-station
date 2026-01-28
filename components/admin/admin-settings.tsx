"use client"

import React from "react"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Upload, Volume2 } from "lucide-react"
import { settingsService } from "@/lib/storage"
import { authService } from "@/lib/auth"
import { useToast } from "@/hooks/use-toast"

export default function AdminSettings() {
  const [notificationSound, setNotificationSound] = useState("")
  const [adminAuthEnabled, setAdminAuthEnabled] = useState(false)
  const [financeAuthEnabled, setFinanceAuthEnabled] = useState(false)
  const [authEnabled, setAuthEnabled] = useState(false) // Declare authEnabled variable
  const { toast } = useToast()

  useEffect(() => {
    setNotificationSound(settingsService.getNotificationSound())
    setAdminAuthEnabled(authService.isAuthEnabled("admin"))
    setFinanceAuthEnabled(authService.isAuthEnabled("finance"))
    setAuthEnabled(authService.isAuthEnabled("admin")) // Initialize authEnabled with admin auth status
  }, [])

  const handleSoundUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file && file.type.startsWith("audio/")) {
      const url = URL.createObjectURL(file)
      setNotificationSound(url)
      settingsService.setNotificationSound(url)
      toast({
        title: "Berhasil",
        description: "Suara notifikasi telah diatur.",
      })
    } else {
      toast({
        title: "Error",
        description: "File harus berupa MP3 atau audio lainnya.",
        variant: "destructive",
      })
    }
  }

  const testSound = () => {
    if (notificationSound) {
      const audio = new Audio(notificationSound)
      audio.play()
    } else {
      toast({
        title: "Tidak Ada Suara",
        description: "Silakan upload file MP3 terlebih dahulu.",
        variant: "destructive",
      })
    }
  }

  const toggleAdminAuth = (enabled: boolean) => {
    if (enabled) {
      authService.enableAuth("admin")
    } else {
      authService.disableAuth("admin")
    }
    setAdminAuthEnabled(enabled)
    toast({
      title: enabled ? "Login Admin Diaktifkan" : "Login Admin Dinonaktifkan",
      description: enabled
        ? "Admin Panel memerlukan login. Integrasikan dengan Supabase untuk autentikasi penuh."
        : "Admin Panel dapat diakses tanpa login.",
    })
  }

  const toggleFinanceAuth = (enabled: boolean) => {
    if (enabled) {
      authService.enableAuth("finance")
    } else {
      authService.disableAuth("finance")
    }
    setFinanceAuthEnabled(enabled)
    toast({
      title: enabled ? "Login Keuangan Diaktifkan" : "Login Keuangan Dinonaktifkan",
      description: enabled
        ? "Laporan Keuangan memerlukan login terpisah. Integrasikan dengan Supabase untuk autentikasi penuh."
        : "Laporan Keuangan dapat diakses tanpa login.",
    })
  }

  const requestNotificationPermission = async () => {
    const granted = await authService.requestNotificationPermission()
    toast({
      title: granted ? "Izin Diberikan" : "Izin Ditolak",
      description: granted
        ? "Notifikasi browser akan muncul untuk pesanan baru."
        : "Izin notifikasi browser ditolak.",
    })
  }

  const toggleAuth = (enabled: boolean) => {
    if (enabled) {
      authService.enableAuth("admin")
    } else {
      authService.disableAuth("admin")
    }
    setAuthEnabled(enabled)
    toast({
      title: enabled ? "Login Admin Diaktifkan" : "Login Admin Dinonaktifkan",
      description: enabled
        ? "Admin Panel memerlukan login. Integrasikan dengan Supabase untuk autentikasi penuh."
        : "Admin Panel dapat diakses tanpa login.",
    })
  }

  return (
    <div className="space-y-6">
      {/* Notification Sound */}
      <Card className="bg-gray-900/50 border-white/10">
        <CardHeader>
          <CardTitle>Konfigurasi Suara Notifikasi Pesanan</CardTitle>
          <CardDescription>Upload file MP3 untuk notifikasi pesanan baru</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="sound-upload">File MP3 Notifikasi</Label>
            <div className="flex gap-2">
              <Input
                id="sound-upload"
                type="file"
                accept="audio/*"
                onChange={handleSoundUpload}
                className="bg-gray-800 border-white/10"
              />
              <Button onClick={testSound} variant="outline" className="border-white/20 bg-transparent">
                <Volume2 className="w-4 h-4 mr-2" />
                Test
              </Button>
            </div>
            <p className="text-xs text-gray-500">
              {notificationSound ? "Suara notifikasi telah diatur" : "Belum ada suara yang diatur"}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Authentication */}
      <Card className="bg-gray-900/50 border-white/10">
        <CardHeader>
          <CardTitle>Sistem Autentikasi (Supabase)</CardTitle>
          <CardDescription>
            Kelola autentikasi terpisah untuk Admin Panel dan Laporan Keuangan
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-gray-800/50 rounded-lg border-l-4 border-green-500">
            <div className="space-y-1">
              <Label htmlFor="admin-auth-toggle" className="cursor-pointer font-semibold">
                Login Admin Panel
              </Label>
              <p className="text-sm text-gray-500">
                {adminAuthEnabled
                  ? "Admin Panel memerlukan login"
                  : "Admin Panel terbuka tanpa login"}
              </p>
            </div>
            <Switch id="admin-auth-toggle" checked={adminAuthEnabled} onCheckedChange={toggleAdminAuth} />
          </div>

          <div className="flex items-center justify-between p-4 bg-gray-800/50 rounded-lg border-l-4 border-blue-500">
            <div className="space-y-1">
              <Label htmlFor="finance-auth-toggle" className="cursor-pointer font-semibold">
                Login Laporan Keuangan
              </Label>
              <p className="text-sm text-gray-500">
                {financeAuthEnabled
                  ? "Laporan Keuangan memerlukan login terpisah"
                  : "Laporan Keuangan terbuka tanpa login"}
              </p>
            </div>
            <Switch id="finance-auth-toggle" checked={financeAuthEnabled} onCheckedChange={toggleFinanceAuth} />
          </div>

          {(adminAuthEnabled || financeAuthEnabled) && (
            <div className="p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
              <p className="text-sm text-yellow-400">
                <strong>Catatan:</strong> Saat ini menggunakan mock authentication. Untuk autentikasi penuh dengan Supabase:
              </p>
              <ol className="text-xs text-yellow-400 mt-2 ml-4 list-decimal space-y-1">
                <li>Buat project di Supabase</li>
                <li>Tambahkan environment variables: NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY</li>
                <li>Buat users table dengan kolom 'role' (admin/finance)</li>
                <li>Uncomment kode Supabase di /lib/auth.ts</li>
              </ol>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Browser Notifications */}
      <Card className="bg-gray-900/50 border-white/10">
        <CardHeader>
          <CardTitle>Notifikasi Browser</CardTitle>
          <CardDescription>Izinkan notifikasi desktop untuk pesanan baru</CardDescription>
        </CardHeader>
        <CardContent>
          <Button onClick={requestNotificationPermission} variant="outline" className="border-white/20 bg-transparent">
            Izinkan Notifikasi Browser
          </Button>
          <p className="text-xs text-gray-500 mt-2">
            Notifikasi akan muncul di desktop/taskbar saat ada pesanan baru
          </p>
        </CardContent>
      </Card>

      {/* System Info */}
      <Card className="bg-gray-900/50 border-white/10">
        <CardHeader>
          <CardTitle>Informasi Sistem</CardTitle>
          <CardDescription>Detail tentang aplikasi Alfa Station</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex justify-between text-sm">
            <span className="text-gray-400">Versi Aplikasi</span>
            <span className="font-medium">1.0.0</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-400">Platform</span>
            <span className="font-medium">Vercel</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-400">Framework</span>
            <span className="font-medium">Next.js 16</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-400">Database</span>
            <span className="font-medium">localStorage (dapat upgrade ke Supabase)</span>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
