-- Supabase SQL Editor で実行してね

-- posts テーブル作成
create table public.posts (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  user_email text not null,
  content text not null check (char_length(content) <= 280),
  created_at timestamp with time zone default timezone('utc', now()) not null
);

-- Row Level Security を有効化
alter table public.posts enable row level security;

-- 誰でも投稿を読める
create policy "Anyone can read posts"
  on public.posts for select
  using (true);

-- 自分の投稿だけ作れる
create policy "Users can insert their own posts"
  on public.posts for insert
  with check (auth.uid() = user_id);

-- リアルタイム有効化
alter publication supabase_realtime add table public.posts;
