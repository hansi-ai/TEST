"use client"

import React, { useEffect, useState } from "react"
import { Auth0Provider as BaseAuth0Provider } from "@auth0/auth0-react"
import { useRouter } from "next/navigation"

interface Auth0ProviderProps {
  children: React.ReactNode
}

export function Auth0Provider({ children }: Auth0ProviderProps) {
  const router = useRouter()
  const [isClient, setIsClient] = useState(false)

  useEffect(() => {
    setIsClient(true)
  }, [])

  const domain = process.env.NEXT_PUBLIC_AUTH0_DOMAIN!
  const clientId = process.env.NEXT_PUBLIC_AUTH0_CLIENT_ID!
  const audience = process.env.NEXT_PUBLIC_AUTH0_AUDIENCE
  const redirectUri = typeof window !== 'undefined' ? window.location.origin : "http://localhost:3000"

  if (!domain || !clientId) {
    console.error("Auth0 environment variables are missing. Please check your .env.local file.")
    return <>{children}</>
  }

  // Don't render Auth0Provider during SSR
  if (!isClient) {
    return <>{children}</>
  }

  const onRedirectCallback = (appState?: any) => {
    router.push(appState?.returnTo || "/")
  }

  return (
    <BaseAuth0Provider
      domain={domain}
      clientId={clientId}
      authorizationParams={{
        redirect_uri: redirectUri,
        audience: audience,
        scope: "openid profile email",
      }}
      onRedirectCallback={onRedirectCallback}
      cacheLocation="localstorage"
    >
      {children}
    </BaseAuth0Provider>
  )
}
