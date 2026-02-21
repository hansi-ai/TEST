"use client"

import { useState, useEffect } from "react"
import { api } from "@/lib/api"

export function useAdminAuth() {
  const [isMounted, setIsMounted] = useState(false)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [isAdmin, setIsAdmin] = useState(false)
  const [user, setUser] = useState<any>(null)

  useEffect(() => {
    setIsMounted(true)
  }, [])

  useEffect(() => {
    if (!isMounted) return

    const checkAdminAuth = async () => {
      try {
        // Check for admin tokens in localStorage
        const accessToken = localStorage.getItem("admin.auth0.access_token")
        const expiresAt = localStorage.getItem("admin.auth0.expires_at")
        const storedUser = localStorage.getItem("admin.auth0.user")
        
        if (accessToken && expiresAt) {
          const isExpired = Date.now() > Number.parseInt(expiresAt)
          
          if (!isExpired) {
            setIsAuthenticated(true)
            
            // Parse stored user
            if (storedUser) {
              const userData = JSON.parse(storedUser)
              setUser(userData)
              
              // Sync with backend and check admin status
              try {
                const syncedUser = await api.syncUser(
                  accessToken,
                  userData.email,
                  userData.name
                )
                setUser(syncedUser)
                setIsAdmin(syncedUser.isAdmin || false)
              } catch (error) {
                console.error("Failed to sync admin user:", error)
              }
            }
          } else {
            // Clear expired tokens
            clearAdminAuth()
          }
        } else {
          setIsAuthenticated(false)
          setIsAdmin(false)
          setUser(null)
        }
      } catch (error) {
        console.error("Error checking admin auth:", error)
        setIsAuthenticated(false)
        setIsAdmin(false)
        setUser(null)
      } finally {
        setIsLoading(false)
      }
    }

    checkAdminAuth()
  }, [isMounted])

  const clearAdminAuth = () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("admin.auth0.access_token")
      localStorage.removeItem("admin.auth0.id_token")
      localStorage.removeItem("admin.auth0.expires_at")
      localStorage.removeItem("admin.auth0.user")
    }
    setIsAuthenticated(false)
    setIsAdmin(false)
    setUser(null)
  }

  const logout = () => {
    clearAdminAuth()
    if (typeof window !== "undefined") {
      window.location.href = "/admin/login"
    }
  }

  const getAccessToken = async () => {
    if (typeof window === "undefined") return null
    
    try {
      const accessToken = localStorage.getItem("admin.auth0.access_token")
      const expiresAt = localStorage.getItem("admin.auth0.expires_at")
      
      if (accessToken && expiresAt && Date.now() < Number.parseInt(expiresAt)) {
        return accessToken
      }
      
      return null
    } catch (error) {
      console.error("Error getting admin access token:", error)
      return null
    }
  }

  const makeAdmin = async (email: string) => {
    try {
      const token = await getAccessToken()
      if (!token) throw new Error("Not authenticated")
      
      return await api.makeAdmin(token, email)
    } catch (error) {
      console.error("Error making user admin:", error)
      throw error
    }
  }

  return {
    user,
    isAuthenticated,
    isLoading,
    isAdmin,
    logout,
    getAccessToken,
    makeAdmin,
  }
}
