'use client'

import { createContext, useContext, useEffect, useState } from 'react'
import type { AppConfig } from './types'

interface CurrentUserContextValue {
  currentUser: string
  setCurrentUser: (user: string) => void
  isAdmin: boolean
  agents: string[]
}

const CurrentUserContext = createContext<CurrentUserContextValue>({
  currentUser: '',
  setCurrentUser: () => {},
  isAdmin: false,
  agents: [],
})

export function CurrentUserProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUserState] = useState('')
  const [admins, setAdmins] = useState<string[]>([])
  const [agents, setAgents] = useState<string[]>([])

  useEffect(() => {
    const stored = localStorage.getItem('crm_current_user') ?? ''
    setCurrentUserState(stored)
    fetch('/api/config')
      .then(r => r.json())
      .then((cfg: AppConfig) => {
        setAgents(cfg.agents)
        setAdmins(cfg.admins ?? [])
      })
  }, [])

  function setCurrentUser(user: string) {
    setCurrentUserState(user)
    localStorage.setItem('crm_current_user', user)
  }

  return (
    <CurrentUserContext.Provider value={{
      currentUser,
      setCurrentUser,
      isAdmin: admins.includes(currentUser),
      agents,
    }}>
      {children}
    </CurrentUserContext.Provider>
  )
}

export function useCurrentUser() {
  return useContext(CurrentUserContext)
}
