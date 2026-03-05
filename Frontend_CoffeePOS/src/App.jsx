import { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { createClient } from '@/lib/supabase/client'
import { LoginForm } from './components/login-form'
import { SignUpForm } from './components/sign-up-form'
import { ForgotPasswordForm } from './components/forgot-password-form'
import { UpdatePasswordForm } from './components/update-password-form'
import Dashboard from './components/dashboard'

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
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={session ? <Dashboard /> : <Navigate to="/login" replace />}
        />
        <Route
          path="/login"
          element={
            session ? (
              <Navigate to="/" replace />
            ) : (
              <div className="flex min-h-screen items-center justify-center">
                <LoginForm />
              </div>
            )
          }
        />
        <Route
          path="/sign-up"
          element={
            session ? (
              <Navigate to="/" replace />
            ) : (
              <div className="flex min-h-screen items-center justify-center">
                <SignUpForm />
              </div>
            )
          }
        />
        <Route
          path="/forgot-password"
          element={
            <div className="flex min-h-screen items-center justify-center">
              <ForgotPasswordForm />
            </div>
          }
        />
        <Route
          path="/update-password"
          element={
            <div className="flex min-h-screen items-center justify-center">
              <UpdatePasswordForm />
            </div>
          }
        />
      </Routes>
    </BrowserRouter>
  )
}