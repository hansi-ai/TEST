"use client"

import Link from "next/link"
import { ShoppingCart, User, Bell } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useState } from "react"
import { usePathname } from "next/navigation"
import Image from "next/image"
import { CartSidebar } from "./cart-sidebar"
import { AuthModal } from "./auth-modal"
import { NotificationSidebar } from "./notification-sidebar"
import { ProfileCompletionModal } from "./profile-completion-modal"
import { EditProfileModal } from "./edit-profile-modal"
import { useAuth } from "@/hooks/use-auth"

export function Header() {
  const [servicesOpen, setServicesOpen] = useState(false)
  const [cartOpen, setCartOpen] = useState(false)
  const [notificationOpen, setNotificationOpen] = useState(false)
  const [authModalOpen, setAuthModalOpen] = useState(false)
  const [editProfileOpen, setEditProfileOpen] = useState(false)
  const pathname = usePathname()
  const { isAuthenticated, logout, user, needsProfileCompletion, completeProfile } = useAuth()

  const isActive = (path: string) => {
    if (path === "/") return pathname === "/"
    return pathname.startsWith(path)
  }

  const isServicesActive = pathname.startsWith("/services")

  const handleAuthClick = () => {
    setAuthModalOpen(true)
  }

  const handleLogout = () => {
    logout()
  }

  return (
    <>
      <header className="bg-[oklch(0.65_0.12_185)] text-white sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <Image src="/images/logo.png" alt="Kandy Pharmacy Logo" width={150} height={60} className="h-12 w-auto" />
          </Link>

          <nav className="hidden md:flex items-center gap-8">
            <Link
              href="/"
              className={`hover:opacity-80 transition-opacity ${
                isActive("/") && !isServicesActive ? "underline decoration-2 underline-offset-8" : ""
              }`}
            >
              Home
            </Link>
            <Link
              href="/about"
              className={`hover:opacity-80 transition-opacity ${
                isActive("/about") ? "underline decoration-2 underline-offset-8" : ""
              }`}
            >
              About
            </Link>
            <div
              className="relative"
              onMouseEnter={() => setServicesOpen(true)}
              onMouseLeave={() => setServicesOpen(false)}
            >
              <Link
                href="/services"
                className={`hover:opacity-80 transition-opacity ${
                  isServicesActive ? "underline decoration-2 underline-offset-8" : ""
                }`}
              >
                Services
              </Link>
              {servicesOpen && (
                <div className="absolute top-full left-0 mt-2 bg-white text-gray-800 rounded-lg shadow-lg py-2 min-w-[200px]">
                  <Link
                    href="/services/prescription-drugs"
                    className="block px-4 py-2 hover:bg-gray-100 transition-colors"
                  >
                    Prescription Drugs
                  </Link>
                  <Link href="/services/wellness" className="block px-4 py-2 hover:bg-gray-100 transition-colors">
                    Wellness
                  </Link>
                  <Link href="/services/baby-care" className="block px-4 py-2 hover:bg-gray-100 transition-colors">
                    Baby Care
                  </Link>
                  <Link
                    href="/services/medical-devices"
                    className="block px-4 py-2 hover:bg-gray-100 transition-colors"
                  >
                    Medical Devices
                  </Link>
                </div>
              )}
            </div>
            <Link
              href="/contact"
              className={`hover:opacity-80 transition-opacity ${
                isActive("/contact") ? "underline decoration-2 underline-offset-8" : ""
              }`}
            >
              Contact
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              className="text-white hover:bg-white/20 transition-colors relative"
              onClick={() => setNotificationOpen(true)}
            >
              <Bell className="h-5 w-5" />
              <span className="absolute top-1 right-1 h-2 w-2 bg-red-500 rounded-full"></span>
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="text-white hover:bg-white/20 transition-colors"
              onClick={() => setCartOpen(true)}
            >
              <ShoppingCart className="h-5 w-5" />
            </Button>
            {isAuthenticated ? (
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => setEditProfileOpen(true)}
                  className="text-sm hidden lg:block hover:underline cursor-pointer"
                >
                  {user?.name || user?.email}
                </button>
                <Button
                  className="bg-white text-[oklch(0.65_0.12_185)] hover:bg-gray-100"
                  onClick={handleLogout}
                >
                  <User className="h-4 w-4 mr-2" />
                  Logout
                </Button>
              </div>
            ) : (
              <Button
                className="bg-white text-[oklch(0.65_0.12_185)] hover:bg-gray-100"
                onClick={handleAuthClick}
              >
                <User className="h-4 w-4 mr-2" />
                Login
              </Button>
            )}
          </div>
        </div>
      </header>

      <NotificationSidebar isOpen={notificationOpen} onClose={() => setNotificationOpen(false)} />

      <CartSidebar
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        isAuthenticated={isAuthenticated}
        onLoginClick={() => {
          setCartOpen(false)
          handleAuthClick()
        }}
      />

      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
      />

      <EditProfileModal
        isOpen={editProfileOpen}
        onClose={() => setEditProfileOpen(false)}
      />

      {needsProfileCompletion && isAuthenticated && (
        <ProfileCompletionModal
          isOpen={true}
          onComplete={completeProfile}
          userEmail={user?.email || ""}
        />
      )}
    </>
  )
}
