"use client"

import { useAuth0 } from "@auth0/auth0-react"
import { useState, useEffect } from "react"
import { api } from "@/lib/api"

export function useAuth() {
  const {
    user: auth0User,
    isAuthenticated: auth0IsAuthenticated,
    isLoading: auth0IsLoading,
    loginWithRedirect,
    logout: auth0Logout,
    getAccessTokenSilently,
  } = useAuth0()
  
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [isAdmin, setIsAdmin] = useState(false)
  const [user, setUser] = useState<any>(null)
  const [needsProfileCompletion, setNeedsProfileCompletion] = useState(false)

  useEffect(() => {
    const checkAuth = async () => {
      if (auth0IsAuthenticated && auth0User) {
        setIsAuthenticated(true)
        
        // Sync with backend and get user profile
        try {
          const token = await getAccessTokenSilently()
          // Only pass name if it's different from email (Auth0 defaults name to email)
          const actualName = auth0User.name !== auth0User.email ? auth0User.name : undefined
          const syncedUser = await api.syncUser(
            token,
            auth0User.email!,
            actualName,
          )
          setUser(syncedUser)
          setIsAdmin(syncedUser.isAdmin || false)
          
          // Check if profile needs completion (missing required fields)
          const profileIncomplete = !syncedUser.phone || !syncedUser.address || !syncedUser.birthday
          setNeedsProfileCompletion(profileIncomplete)
        } catch (error) {
          console.error("Failed to sync user:", error)
        }
      } else {
        setIsAuthenticated(false)
        setIsAdmin(false)
        setUser(null)
        setNeedsProfileCompletion(false)
      }
      
      setIsLoading(auth0IsLoading)
    }

    checkAuth()
  }, [auth0IsAuthenticated, auth0IsLoading, auth0User, getAccessTokenSilently])

  const login = async () => {
    await loginWithRedirect({
      appState: { returnTo: window.location.pathname },
    })
  }

  const signup = async () => {
    await loginWithRedirect({
      authorizationParams: {
        screen_hint: 'signup',
        prompt: 'login',
      },
      appState: { returnTo: window.location.pathname },
    })
  }

  const completeProfile = async () => {
    // Refresh user data after profile completion
    if (auth0User) {
      try {
        const token = await getAccessTokenSilently()
        // Only pass name if it's different from email (Auth0 defaults name to email)
        const actualName = auth0User.name !== auth0User.email ? auth0User.name : undefined
        const syncedUser = await api.syncUser(
          token,
          auth0User.email!,
          actualName,
        )
        setUser(syncedUser)
        setNeedsProfileCompletion(false)
      } catch (error) {
        console.error("Failed to refresh user:", error)
      }
    }
  }

  const logout = () => {
    setIsAdmin(false)
    setUser(null)
    
    auth0Logout({
      logoutParams: {
        returnTo: window.location.origin,
      },
    })
  }

  const getAccessToken = async () => {
    try {
      return await getAccessTokenSilently()
    } catch (error) {
      console.error("Error getting access token:", error)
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
    needsProfileCompletion,
    login,
    signup,
    completeProfile,
    logout,
    getAccessToken,
    makeAdmin,
  }
}
