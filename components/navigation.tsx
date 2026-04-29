"use client"

import { useTheme } from "./theme-provider"
import { Moon, Sun, Menu, X, LogOut, Shield, Home, Clock, BarChart3, FileText, User, Settings, ChevronDown } from "lucide-react"
import { useState, useEffect } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useAuth } from "@/hooks/use-auth"
import { Button } from "@/components/ui/button"

export function Navigation() {
  const [mounted, setMounted] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const { theme, toggleTheme } = useTheme()
  const { user, logout, isAuthenticated } = useAuth()
  const router = useRouter()

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    // Close menus on route change
    setMobileMenuOpen(false)
    setUserMenuOpen(false)
  }, [])

  const handleLogoClick = (e: React.MouseEvent) => {
    e.preventDefault()
    // Hard refresh the page
    window.location.href = '/'
  }

  if (!mounted) return null

  const handleLogout = () => {
    logout()
    setMobileMenuOpen(false)
    setUserMenuOpen(false)
  }

  const navLinks = [
    { href: "/", label: "Analyzer", icon: Shield },
    ...(isAuthenticated ? [
      { href: "/history", label: "History", icon: Clock },
      { href: "/dashboard", label: "Dashboard", icon: BarChart3 },
    ] : []),
    { href: "/docs", label: "API Docs", icon: FileText },
  ]

  return (
    <header className="border-b border-border/50 bg-card/40 backdrop-blur-xl sticky top-0 z-50 shadow-sm">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          {/* Logo */}
          <button
            onClick={handleLogoClick}
            className="flex items-center gap-2 sm:gap-3 group cursor-pointer hover:opacity-80 transition-opacity duration-200"
          >
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg bg-gradient-to-br from-primary via-secondary to-accent flex items-center justify-center group-hover:shadow-lg group-hover:shadow-primary/25 transition-all duration-300">
              <span className="text-primary-foreground font-bold text-base sm:text-lg">MG</span>
            </div>
            <div className="hidden sm:block">
              <h1 className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                MailGuard
              </h1>
              <p className="text-xs text-muted-foreground">Email Security</p>
            </div>
          </button>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1">
            {navLinks.map((link) => {
              const Icon = link.icon
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg text-foreground hover:text-primary hover:bg-primary/10 transition-all duration-200"
                >
                  <Icon className="w-4 h-4" />
                  <span className="text-sm font-medium">{link.label}</span>
                </Link>
              )
            })}
          </nav>

          {/* Right Side Actions */}
          <div className="flex items-center gap-2 sm:gap-4">
            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg hover:bg-secondary/50 transition-colors duration-200"
              aria-label="Toggle theme"
            >
              {theme === "light" ? (
                <Moon className="w-5 h-5" />
              ) : (
                <Sun className="w-5 h-5" />
              )}
            </button>

            {/* Desktop Auth Buttons */}
            {!isAuthenticated && (
              <div className="hidden sm:flex items-center gap-2 pl-4 border-l border-border/50">
                <Link href="/login">
                  <Button variant="outline" size="sm" className="text-xs sm:text-sm">
                    Sign In
                  </Button>
                </Link>
                <Link href="/signup">
                  <Button
                    size="sm"
                    className="bg-gradient-to-r from-primary to-accent text-primary-foreground text-xs sm:text-sm"
                  >
                    Sign Up
                  </Button>
                </Link>
              </div>
            )}

            {/* Desktop User Menu */}
            {isAuthenticated && (
              <div className="hidden lg:block">
                <div className="relative">
                  <button
                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-secondary/50 transition-colors duration-200 group"
                  >
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-xs font-bold text-primary-foreground">
                      {user?.fullName?.[0]?.toUpperCase() || 'U'}
                    </div>
                    <span className="text-sm font-medium text-foreground">{user?.fullName}</span>
                    <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${userMenuOpen ? 'rotate-180' : ''}`} />
                  </button>

                  {/* User Dropdown Menu */}
                  {userMenuOpen && (
                    <div className="absolute right-0 mt-2 w-48 rounded-lg border border-border/50 bg-card shadow-lg animate-fade-in">
                      <div className="p-4 border-b border-border/50">
                        <p className="text-sm font-medium text-foreground">{user?.fullName}</p>
                        <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
                      </div>
                      <nav className="p-2 space-y-1">
                        <Link
                          href="/profile"
                          className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-secondary/50 transition-colors duration-200 text-sm"
                          onClick={() => setUserMenuOpen(false)}
                        >
                          <User className="w-4 h-4" />
                          Profile
                        </Link>
                        <Link
                          href="/settings"
                          className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-secondary/50 transition-colors duration-200 text-sm"
                          onClick={() => setUserMenuOpen(false)}
                        >
                          <Settings className="w-4 h-4" />
                          Settings
                        </Link>
                      </nav>
                      <div className="p-2 border-t border-border/50">
                        <button
                          onClick={handleLogout}
                          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-destructive/10 transition-colors duration-200 text-sm text-destructive"
                        >
                          <LogOut className="w-4 h-4" />
                          Logout
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-lg hover:bg-secondary/50 transition-colors duration-200"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Menu */}
        {mobileMenuOpen && (
          <nav className="lg:hidden border-t border-border/50 bg-gradient-soft animate-slide-down">
            <div className="space-y-1 px-4 py-4">
              {navLinks.map((link) => {
                const Icon = link.icon
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-primary/10 transition-colors duration-200 text-foreground"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="text-sm font-medium">{link.label}</span>
                  </Link>
                )
              })}

              {isAuthenticated && (
                <div className="pt-4 border-t border-border/50 mt-4">
                  <div className="px-4 py-3 mb-3 rounded-lg bg-primary/5 border border-primary/10">
                    <p className="text-sm font-medium text-foreground">{user?.fullName}</p>
                    <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
                  </div>
                  <Link
                    href="/profile"
                    className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-secondary/50 transition-colors duration-200 text-foreground"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <User className="w-5 h-5" />
                    <span className="text-sm font-medium">Profile</span>
                  </Link>
                  <Link
                    href="/settings"
                    className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-secondary/50 transition-colors duration-200 text-foreground"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <Settings className="w-5 h-5" />
                    <span className="text-sm font-medium">Settings</span>
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-destructive/10 transition-colors duration-200 text-destructive text-sm font-medium"
                  >
                    <LogOut className="w-5 h-5" />
                    Logout
                  </button>
                </div>
              )}

              {!isAuthenticated && (
                <div className="pt-4 border-t border-border/50 mt-4 space-y-2">
                  <Link
                    href="/login"
                    className="block px-4 py-3 rounded-lg hover:bg-secondary/50 transition-colors duration-200 text-center text-sm font-medium"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Sign In
                  </Link>
                  <Link
                    href="/signup"
                    className="block px-4 py-3 rounded-lg bg-gradient-to-r from-primary to-accent text-primary-foreground text-center text-sm font-medium"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Sign Up
                  </Link>
                </div>
              )}
            </div>
          </nav>
        )}
      </div>
    </header>
  )
}
