import { useEffect, useState } from 'react';
import { api, apiPaths } from '../lib/api';
import { originalPosts } from '../lib/content';
import type { Post } from '../types';
export function usePosts() {
  const [posts, setPosts] = useState<Post[]>(originalPosts);
  const [offline, setOffline] = useState(false);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let alive = true;
    api<Post[]>(apiPaths.posts)
      .then((rows) => {
        if (alive) {
          setPosts(rows);
          setOffline(false);
        }
      })
      .catch(() => {
        if (alive) setOffline(true);
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, []);
  return { posts, offline, loading };
}
