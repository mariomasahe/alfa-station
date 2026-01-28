"use client"

export const dynamic = 'force-dynamic'

import React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { ArrowLeft, ShieldAlert } from "lucide-react"
import Link from "next/link"
import FinancialReport from "@/components/admin/financial-report"
import { authService } from "@/lib/auth"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { useToast } from "@/hooks/use-toast"

export default function FinancePage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [authEnabled, setAuthEnabled] = useState(false)
  const [loading, setLoading] = useState(true)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const { toast } = useToast()

  useEffect(() => {
    checkAuth()
  }, [])

  const checkAuth = () => {
    const enabled = authService.isAuthEnabled("finance")
    setAuthEnabled(enabled)
    
    if (!enabled) {
      setIsAuthenticated(true)
      setLoading(false)
    } else {
      const authenticated = authService.isAuthenticated("finance")
      setIsAuthenticated(authenticated)
      setLoading(false)
    }
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // TODO: Implement Supabase authentication here
    // const { error } = await supabase.auth.signInWithPassword({ email, password })
    
    // For now, use mock authentication
    if (email && password) {
      authService.login("finance", email, password)
      setIsAuthenticated(true)
      toast({
        title: "Login Berhasil",
        description: "Selamat datang di sistem laporan keuangan.",
      })
    } else {
      toast({
        title: "Login Gagal",
        description: "Email dan password harus diisi.",
        variant: "destructive",
      })
    }
  }

  const handleLogout = () => {
    authService.logout("finance")
    setIsAuthenticated(false)
    setEmail("")
    setPassword("")
    toast({
      title: "Logout Berhasil",
      description: "Anda telah keluar dari sistem.",
    })
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-black flex items-center justify-center">
        <div className="animate-pulse text-gray-400">Loading...</div>
      </div>
    )
  }

  if (authEnabled && !isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-black">
        <div className="sticky top-0 z-50 backdrop-blur-xl bg-gray-950/80 border-b border-white/10">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center gap-4">
              <Link href="/cashier">
                <Button variant="ghost" size="icon">
                  <ArrowLeft className="w-5 h-5" />
                </Button>
              </Link>
              <div>
                <h1 className="text-2xl font-bold">Laporan Keuangan</h1>
                <p className="text-sm text-gray-400">Login diperlukan untuk akses</p>
              </div>
            </div>
          </div>
        </div>

        <div className="container mx-auto px-4 py-16 flex items-center justify-center">
          <Card className="w-full max-w-md bg-gray-900/50 border-white/10">
            <CardContent className="pt-6">
              <div className="text-center mb-6">
                <ShieldAlert className="w-16 h-16 mx-auto mb-4 text-yellow-400" />
                <h2 className="text-2xl font-bold mb-2">Login Required</h2>
                <p className="text-gray-400 text-sm">
                  Silakan login untuk mengakses laporan keuangan
                </p>
              </div>

              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="text-sm text-gray-400 mb-2 block">Email</label>
                  <Input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@alfastation.com"
                    className="bg-gray-800 border-white/10"
                    required
                  />
                </div>

                <div>
                  <label className="text-sm text-gray-400 mb-2 block">Password</label>
                  <Input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="bg-gray-800 border-white/10"
                    required
                  />
                </div>

                <Button type="submit" className="w-full bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700">
                  Login
                </Button>

                <p className="text-xs text-center text-gray-500">
                  Authentication saat ini disabled. Aktifkan di Admin {'>'} Pengaturan
                </p>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-black">
      <div className="sticky top-0 z-50 backdrop-blur-xl bg-gray-950/80 border-b border-white/10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/cashier">
                <Button variant="ghost" size="icon">
                  <ArrowLeft className="w-5 h-5" />
                </Button>
              </Link>
              <div>
                <h1 className="text-2xl font-bold">Laporan Keuangan</h1>
                <p className="text-sm text-gray-400">Rekap pendapatan harian, bulanan & tahunan</p>
              </div>
            </div>
            {authEnabled && (
              <Button variant="outline" onClick={handleLogout} className="border-white/20 bg-transparent">
                Logout
              </Button>
            )}
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6">
        <FinancialReport />
      </div>
    </div>
  )
}
