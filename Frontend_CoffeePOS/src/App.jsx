import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { LoginForm } from './components/login-form'
import Dashboard from './components/Dashboard'

export default function App() {
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const supabase = createClient()

    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      setLoading(false)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
    })

    return () => subscription.unsubscribe()
  }, [])

  if (loading) return <div>Loading...</div>

  return (
    <>
      {session ? (
        <Dashboard />
      ) : (
        <div className="flex min-h-screen items-center justify-center">
          <LoginForm />
        </div>
      )}
    </>
  )
}