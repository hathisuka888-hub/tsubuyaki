import { useState } from 'react'
import { supabase } from '../lib/supabase'

const MAX_LENGTH = 280

export default function PostForm({ userId, userEmail }) {
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!content.trim()) return
    setLoading(true)
    setError(null)

    const { error } = await supabase
      .from('posts')
      .insert([{ content: content.trim(), user_id: userId, user_email: userEmail }])

    if (error) {
      setError(error.message)
    } else {
      setContent('')
    }
    setLoading(false)
  }

  const remaining = MAX_LENGTH - content.length

  return (
    <div className="post-form">
      <form onSubmit={handleSubmit}>
        <textarea
          placeholder="いまどうしてる？"
          value={content}
          onChange={(e) => setContent(e.target.value.slice(0, MAX_LENGTH))}
          rows={3}
        />
        {error && <p className="error">{error}</p>}
        <div className="form-footer">
          <span className={remaining < 30 ? 'counter warning' : 'counter'}>
            {remaining}
          </span>
          <button type="submit" disabled={loading || !content.trim()}>
            {loading ? '投稿中...' : 'つぶやく'}
          </button>
        </div>
      </form>
    </div>
  )
}
