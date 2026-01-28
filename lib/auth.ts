"use client"

// Authentication Service
// Separated authentication for Admin and Finance
// Currently using localStorage, ready to migrate to Supabase

export type AuthRole = "admin" | "finance"

export const authService = {
  // Check if authentication is enabled
  isAuthEnabled: (role: AuthRole = "admin"): boolean => {
    if (typeof window === "undefined") return false
    const enabled = localStorage.getItem(`${role}_auth_enabled`)
    return enabled === "true"
  },

  // Enable authentication for specific role
  enableAuth: (role: AuthRole) => {
    localStorage.setItem(`${role}_auth_enabled`, "true")
  },

  // Disable authentication for specific role
  disableAuth: (role: AuthRole) => {
    localStorage.setItem(`${role}_auth_enabled`, "false")
    authService.logout(role)
  },

  // Check if user is authenticated for specific role
  isAuthenticated: (role: AuthRole): boolean => {
    if (typeof window === "undefined") return false
    
    // Check if auth is even enabled for this role
    if (!authService.isAuthEnabled(role)) return true // Open access if disabled

    // Check session
    const session = localStorage.getItem(`${role}_session`)
    if (!session) return false

    // Check if session is expired (24 hours)
    const sessionData = JSON.parse(session)
    const expiresAt = new Date(sessionData.expiresAt)
    const now = new Date()

    if (now > expiresAt) {
      authService.logout(role)
      return false
    }

    return true
  },

  // Login (mock for now, will be replaced with Supabase)
  login: (role: AuthRole, email?: string, password?: string) => {
    // Mock validation - will be replaced with Supabase
    const expiresAt = new Date()
    expiresAt.setHours(expiresAt.getHours() + 24) // 24 hours from now

    const session = {
      userId: `mock-${role}-user`,
      role,
      email: email || `${role}@alfastation.local`,
      expiresAt: expiresAt.toISOString(),
    }

    localStorage.setItem(`${role}_session`, JSON.stringify(session))
    return { success: true, user: session }
  },

  // Logout specific role
  logout: (role: AuthRole) => {
    localStorage.removeItem(`${role}_session`)
  },

  // Get current session for role
  getSession: (role: AuthRole) => {
    if (typeof window === "undefined") return null
    const session = localStorage.getItem(`${role}_session`)
    return session ? JSON.parse(session) : null
  },

  // Request browser notification permission
  requestNotificationPermission: async () => {
    if ("Notification" in window && Notification.permission === "default") {
      const permission = await Notification.requestPermission()
      return permission === "granted"
    }
    return false
  },

  // TODO: Supabase integration functions
  // These will be implemented when Supabase is enabled
  /*
  async loginWithSupabase(email: string, password: string, role: AuthRole) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })
    
    if (error) throw error
    
    // Check role from user metadata
    const userRole = data.user?.user_metadata?.role
    if (userRole !== role) {
      throw new Error("Unauthorized role")
    }
    
    return data
  },

  async logoutWithSupabase() {
    const { error } = await supabase.auth.signOut()
    if (error) throw error
  },

  async getSupabaseSession() {
    const { data: { session } } = await supabase.auth.getSession()
    return session
  },

  async checkSupabaseRole(userId: string): Promise<AuthRole> {
    // Query user role from Supabase database
    const { data, error } = await supabase
      .from('users')
      .select('role')
      .eq('id', userId)
      .single()
    
    if (error) throw error
    return data.role as AuthRole
  },
  */
}
