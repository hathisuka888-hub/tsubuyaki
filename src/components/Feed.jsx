import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'

export default function Feed() {
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchPosts = async () => {
      const { data, error } = await supabase
        .from('posts')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(50)

      if (!error) setPosts(data || [])
      setLoading(false)
    }

    fetchPosts()

    const channel = supabase
      .channel('posts-realtime')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'posts' }, (payload) => {
        setPosts((prev) => [payload.new, ...prev])
      })
      .subscribe()

    return () => supabase.removeChannel(channel)
  }, [])

  if (loading) return <div className="loading">投稿を読み込み中...</div>

  return (
    <div className="feed">
      {posts.length === 0 ? (
        <p className="empty">まだ投稿がないよ。最初のつぶやきをしてみよう！</p>
      ) : (
        posts.map((post) => (
          <div key={post.id} className="post">
            <div className="post-header">
              <span className="user-email">{post.user_email}</span>
              <span className="post-date">
                {new Date(post.created_at).toLocaleString('ja-JP')}
              </span>
            </div>
            <p className="post-content">{post.content}</p>
          </div>
        ))
      )}
    </div>
  )
}
