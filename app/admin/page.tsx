"use client"

export const dynamic = 'force-dynamic'

import React from "react"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ArrowLeft, Settings, QrCode, TrendingUp, Shield, Sparkles } from "lucide-react"
import Link from "next/link"
import { authService } from "@/lib/auth"
import AdminSettings from "@/components/admin/admin-settings"
import QRGenerator from "@/components/admin/qr-generator"
import FinancialReport from "@/components/admin/financial-report"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"

export default function AdminPage() {
  const [authEnabled, setAuthEnabled] = useState(false)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")

  useEffect(() => {
    const enabled = authService.isAuthEnabled("admin")
    setAuthEnabled(enabled)
    
    if (!enabled) {
      setIsAuthenticated(true)
    } else {
      setIsAuthenticated(authService.isAuthenticated("admin"))
    }
  }, [])

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    
    if (email && password) {
      authService.login("admin", email, password)
      setIsAuthenticated(true)
    } else {
      setError("Email dan password harus diisi")
    }
  }

  const handleLogout = () => {
    authService.logout("admin")
    setIsAuthenticated(false)
    setEmail("")
    setPassword("")
  }

  if (authEnabled && !isAuthenticated) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center p-6">
        {/* Background */}
        <div className="fixed inset-0 pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-white/5 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-white/3 rounded-full blur-3xl animate-pulse" />
        </div>

        <Card className="w-full max-w-md glass-strong border-white/20 relative z-10">
          <CardHeader className="text-center space-y-4">
            <div className="mx-auto w-16 h-16 rounded-2xl glass flex items-center justify-center">
              <Shield className="w-8 h-8" />
            </div>
            <div>
              <CardTitle className="text-3xl font-bold text-white">Admin Access</CardTitle>
              <CardDescription className="text-white/60 mt-2">Secure authentication required</CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Label className="text-white/80">Email</Label>
                <Input
                  type="email"
                  placeholder="admin@alfastation.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="glass border-white/20 h-12 text-white placeholder:text-white/40"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-white/80">Password</Label>
                <Input
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="glass border-white/20 h-12 text-white placeholder:text-white/40"
                />
              </div>
              {error && <p className="text-sm text-red-400">{error}</p>}
              <Button type="submit" className="w-full bg-white text-black hover:bg-white/90 h-12 text-base font-semibold">
                Login to Admin
              </Button>
              <p className="text-xs text-center text-white/40">
                Demo mode: Use any credentials to login
              </p>
            </form>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Background */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-white/5 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-white/3 rounded-full blur-3xl animate-pulse" />
      </div>

      {/* Header */}
      <div className="sticky top-0 z-50 glass border-b border-white/10">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/">
                <Button variant="ghost" size="icon" className="hover:bg-white/10">
                  <ArrowLeft className="w-5 h-5" />
                </Button>
              </Link>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl glass flex items-center justify-center">
                  <Shield className="w-5 h-5" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold tracking-tight">Admin Panel</h1>
                  <p className="text-sm text-white/60">System management & reports</p>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {authEnabled && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleLogout}
                  className="border-white/20 hover:bg-white/10 bg-transparent"
                >
                  Logout
                </Button>
              )}
              <div className="px-4 py-2 rounded-full glass border border-white/20 flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                <span className="text-sm font-medium">Admin</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-6 py-8 relative z-10">
        <Tabs defaultValue="financial" className="space-y-6">
          <TabsList className="glass-strong border-white/10 p-1">
            <TabsTrigger value="financial" className="data-[state=active]:bg-white/10">
              <TrendingUp className="w-4 h-4 mr-2" />
              Financial Report
            </TabsTrigger>
            <TabsTrigger value="qr" className="data-[state=active]:bg-white/10">
              <QrCode className="w-4 h-4 mr-2" />
              QR Generator
            </TabsTrigger>
            <TabsTrigger value="settings" className="data-[state=active]:bg-white/10">
              <Settings className="w-4 h-4 mr-2" />
              Settings
            </TabsTrigger>
          </TabsList>

          <TabsContent value="financial" className="space-y-4">
            <FinancialReport />
          </TabsContent>

          <TabsContent value="qr" className="space-y-4">
            <QRGenerator />
          </TabsContent>

          <TabsContent value="settings" className="space-y-4">
            <AdminSettings />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
