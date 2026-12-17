import React, { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import Navbar from '../components/navbar'
import useDocumentTitle from '../hooks/useDocumentTitle'
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from '../components/ui/card'

const Posts = ({ theme, onToggleTheme }) => {
  useDocumentTitle('Journal')
  const [posts, setPosts] = useState([])

  useEffect(() => {
    fetch('/posts/index.json')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setPosts(data)
        } else if (Array.isArray(data.posts)) {
          setPosts(data.posts)
        }
      })
      .catch((err) => {
        console.error('Failed to load posts index:', err)
      })
  }, [])

  const normalizedPosts = useMemo(() => {
    return [...posts].sort((a, b) => {
      const dateA = new Date(a.date || 0).getTime()
      const dateB = new Date(b.date || 0).getTime()
      return dateB - dateA
    })
  }, [posts])

  const normalizeTags = (value) => {
    if (!value) return []
    if (Array.isArray(value)) return value.filter(Boolean)
    if (typeof value === 'string') {
      return value
        .split(',')
        .map((tag) => tag.trim())
        .filter(Boolean)
    }
    return []
  }

  const isRecentPost = (dateValue) => {
    const time = new Date(dateValue || 0).getTime()
    if (!Number.isFinite(time)) return false
    const diff = Date.now() - time
    const twoWeeks = 14 * 24 * 60 * 60 * 1000
    return diff >= 0 && diff <= twoWeeks
  }

  const getReadingTime = (post) => {
    const minutes = Number(post?.readingTime)
    if (Number.isFinite(minutes) && minutes > 0) return minutes
    const words = (post?.description || '').split(/\s+/).filter(Boolean).length
    return words ? Math.max(1, Math.round(words / 200)) : null
  }

  return (
    <div className="container mx-auto px-4 pt-3 pb-10">
      <Navbar theme={theme} onToggleTheme={onToggleTheme} />

      <div className="mx-auto max-w-3xl mt-12 mb-10 text-center">
        <p className="text-xs uppercase tracking-[0.3em] text-steel">
          Journal
        </p>
        <h1 className="text-3xl sm:text-5xl font-display text-haze mt-3">
          All journal entries
        </h1>
        <p className="text-fog mt-4">
          Notes on game design, tools, coursework and side quests, written as I learn.
        </p>
      </div>

      {normalizedPosts.length === 0 ? (
        <p className="text-steel text-center">No entries yet. Add one via the CMS!</p>
      ) : (
        <div className="mx-auto max-w-6xl grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {normalizedPosts.map((post) => {
            const tags = normalizeTags(post.tags)
            const isNew = isRecentPost(post.date)
            const readingTime = getReadingTime(post)
            const badges = [
              ...(post.category ? [post.category] : []),
              ...tags,
            ]
            const thumbnailSrc = post.thumbnail || post.image || ''
            const thumbnailAlt = post.thumbnail
              ? post.thumbnailAlt || post.title || ''
              : post.imageAlt || post.title || ''
            const maxBadges = 4
            const extraCount = badges.length - maxBadges
            const displayBadges =
              extraCount > 0
                ? [...badges.slice(0, maxBadges - 1), `+${extraCount} more`]
                : badges.slice(0, maxBadges)

            return (
              <Card
                key={post.slug}
                className="card-interactive shadow-glow hover:shadow-ember transition duration-300 hover:-translate-y-1 scanline"
              >
                <CardHeader>
                  <div className="card-tag-row flex flex-wrap gap-2 mb-3">
                    {isNew ? (
                      <span className="card-badge card-badge--new text-[10px] uppercase tracking-[0.25em] rounded-full px-3 py-1">
                        New
                      </span>
                    ) : null}
                    {displayBadges.map((badge) => (
                      <span
                        key={badge}
                        className="card-badge text-[10px] uppercase tracking-[0.25em] text-steel border border-slate/70 rounded-full px-3 py-1"
                      >
                        {badge}
                      </span>
                    ))}
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="card-thumb">
                      {thumbnailSrc ? (
                        <img
                          src={thumbnailSrc}
                          alt={thumbnailAlt}
                          loading="lazy"
                          decoding="async"
                        />
                      ) : (
                        <img
                          src="/brand/charlesville-logo-128.png"
                          alt=""
                          aria-hidden="true"
                          className="card-thumb__placeholder"
                        />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <CardTitle className="text-xl mb-1 text-haze">
                        {post.title}
                      </CardTitle>
                      <div className="card-meta">
                        <CardDescription className="text-xs uppercase tracking-[0.2em] text-steel">
                          {post.date ? new Date(post.date).toLocaleDateString() : 'Entry'}
                        </CardDescription>
                        {readingTime ? (
                          <span className="card-readtime">~{readingTime} min read</span>
                        ) : null}
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-fog card-description-clamp">
                    {post.description}
                  </p>
                </CardContent>
                <CardFooter>
                  <Link
                    to={`/posts/${post.slug}`}
                    className="text-neon hover:text-haze underline"
                  >
                    Read entry
                  </Link>
                </CardFooter>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default Posts
