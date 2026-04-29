"use client"

import { Navigation } from "@/components/navigation"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/hooks/use-auth"
import { useTheme } from "@/components/theme-provider"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Bell, Moon, Sun, Lock, LogOut } from "lucide-react"

export default function SettingsPage() {
  const { user, isAuthenticated, logout } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const router = useRouter()
  const [mounted, setMounted] = useState(false)
  const [notifications, setNotifications] = useState(true)
  const [emailNotifications, setEmailNotifications] = useState(true)

  useEffect(() => {
    setMounted(true)
    if (!isAuthenticated) {
      router.push("/login")
    }
  }, [isAuthenticated, router])

  const handleLogout = () => {
    logout()
    router.push("/")
  }

  if (!mounted || !user) return null

  return (
    <main className="min-h-screen bg-gradient-to-br from-background via-background to-secondary/10">
      <Navigation />
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-2xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-foreground mb-2">Settings</h1>
            <p className="text-muted-foreground">Manage your preferences and account settings</p>
          </div>

          {/* Appearance Settings */}
          <Card className="p-6 border border-border mb-6">
            <h2 className="text-xl font-bold text-foreground mb-4 flex items-center gap-2">
              {theme === "light" ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              Appearance
            </h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 rounded-lg bg-secondary/50">
                <div>
                  <p className="font-medium text-foreground">Dark Mode</p>
                  <p className="text-sm text-muted-foreground">Toggle between light and dark theme</p>
                </div>
                <Button onClick={toggleTheme} variant="outline" className="bg-transparent">
                  {theme === "light" ? "Enable" : "Disable"}
                </Button>
              </div>
            </div>
          </Card>

          {/* Notification Settings */}
          <Card className="p-6 border border-border mb-6">
            <h2 className="text-xl font-bold text-foreground mb-4 flex items-center gap-2">
              <Bell className="w-5 h-5" />
              Notifications
            </h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 rounded-lg bg-secondary/50">
                <div>
                  <p className="font-medium text-foreground">In-App Notifications</p>
                  <p className="text-sm text-muted-foreground">Receive notifications for analysis results</p>
                </div>
                <input
                  type="checkbox"
                  checked={notifications}
                  onChange={(e) => setNotifications(e.target.checked)}
                  className="w-5 h-5 rounded cursor-pointer"
                />
              </div>
              <div className="flex items-center justify-between p-4 rounded-lg bg-secondary/50">
                <div>
                  <p className="font-medium text-foreground">Email Notifications</p>
                  <p className="text-sm text-muted-foreground">Get email updates about your account</p>
                </div>
                <input
                  type="checkbox"
                  checked={emailNotifications}
                  onChange={(e) => setEmailNotifications(e.target.checked)}
                  className="w-5 h-5 rounded cursor-pointer"
                />
              </div>
            </div>
          </Card>

          {/* Account Settings */}
          <Card className="p-6 border border-border mb-6">
            <h2 className="text-xl font-bold text-foreground mb-4 flex items-center gap-2">
              <Lock className="w-5 h-5" />
              Account
            </h2>
            <div className="space-y-4">
              <div className="p-4 rounded-lg bg-secondary/50">
                <p className="font-medium text-foreground mb-2">Email Address</p>
                <p className="text-sm text-muted-foreground">{user.email}</p>
              </div>
              <div className="p-4 rounded-lg bg-secondary/50">
                <p className="font-medium text-foreground mb-2">Full Name</p>
                <p className="text-sm text-muted-foreground">{user.fullName}</p>
              </div>
              <Button variant="outline" className="w-full bg-transparent">
                Change Password
              </Button>
            </div>
          </Card>

          {/* Danger Zone */}
          <Card className="p-6 border border-destructive/30 bg-destructive/5 mb-6">
            <h2 className="text-xl font-bold text-destructive mb-4 flex items-center gap-2">
              <LogOut className="w-5 h-5" />
              Danger Zone
            </h2>
            <div className="space-y-4">
              <Button
                onClick={handleLogout}
                variant="outline"
                className="w-full bg-destructive/10 text-destructive hover:bg-destructive/20 border-destructive/30"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </main>
  )
}
