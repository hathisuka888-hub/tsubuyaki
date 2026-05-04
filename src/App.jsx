import { useState, useEffect } from 'react'
import { supabase } from './lib/supabase'
import Auth from './components/Auth'
import Feed from './components/Feed'
import PostForm from './components/PostForm'

export default function App() {
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      setLoading(false)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
    })

    return () => subscription.unsubscribe()
  }, [])

  if (loading) return <div className="loading">読み込み中...</div>

  return (
    <div className="app">
      <header>
        <h1>🐦 つぶやき</h1>
        {session && (
          <div className="header-right">
            <span className="header-email">{session.user.email}</span>
            <button onClick={() => supabase.auth.signOut()} className="logout-btn">
              ログアウト
            </button>
          </div>
        )}
      </header>
      <main>
        {!session ? (
          <Auth />
        ) : (
          <>
            <PostForm userId={session.user.id} userEmail={session.user.email} />
            <Feed />
          </>
        )}
      </main>
    </div>
  )
}
