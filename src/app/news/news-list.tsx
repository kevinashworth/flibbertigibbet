'use client'

import { useEffect, useRef, useState } from 'react'
import { STORY_COUNT } from './constants'

interface Story {
  id: number
  title: string
  url: string | null
  score: number
  by: string
}

const REVALIDATE = 30

export function NewsList({
  initialStories,
  serverFetchTime,
}: {
  initialStories: Story[]
  serverFetchTime: number
}) {
  const [stories, setStories] = useState(initialStories)
  const [clientFetchTime, setClientFetchTime] = useState<number | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [now, setNow] = useState(Date.now)
  const serverStories = useRef(initialStories)

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now), 1000)
    return () => clearInterval(id)
  }, [])

  const elapsed = Math.floor((now - serverFetchTime) / 1000)
  const remaining = Math.max(0, REVALIDATE - elapsed)
  const isPastRevalidate = elapsed >= REVALIDATE

  function elapsedStr(seconds: number) {
    const m = Math.floor(seconds / 60)
    const s = seconds % 60
    return m > 0 ? `${m}m ${s}s` : `${s}s`
  }

  const nowStr = new Date(now).toLocaleTimeString()

  async function fetchLatest() {
    setIsLoading(true)
    try {
      const res = await fetch(
        'https://hacker-news.firebaseio.com/v0/topstories.json',
      )
      const ids: number[] = await res.json()
      const batch = ids.slice(0, STORY_COUNT)
      const storyResults = await Promise.all(
        batch.map(async (id: number) => {
          const r = await fetch(
            `https://hacker-news.firebaseio.com/v0/item/${id}.json`,
          )
          const data = await r.json()
          if (!data || data.type !== 'story') return null
          return {
            id: data.id,
            title: data.title,
            url: data.url || `https://news.ycombinator.com/item?id=${data.id}`,
            score: data.score ?? 0,
            by: data.by ?? 'unknown',
          } as Story
        }),
      )
      setStories(storyResults.filter((s): s is Story => s !== null))
      setClientFetchTime(Date.now())
    } finally {
      setIsLoading(false)
    }
  }

  function showServerStories() {
    setStories(serverStories.current)
    setClientFetchTime(null)
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-3">
        <button
          onClick={fetchLatest}
          disabled={isLoading}
          className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-violet-500 disabled:opacity-50 dark:bg-violet-500 dark:hover:bg-violet-400"
        >
          {isLoading ? 'Fetching...' : 'Fetch Latest'}
        </button>

        {clientFetchTime && (
          <button
            onClick={showServerStories}
            className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium transition hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-900"
          >
            Show Server Stories
          </button>
        )}
      </div>

      {clientFetchTime && (
        <p className="text-xs text-zinc-500">
          Showing client-fetched batch from {new Date(clientFetchTime).toLocaleTimeString()}.
          <button
            onClick={showServerStories}
            className="ml-1 underline hover:text-zinc-700 dark:hover:text-zinc-300"
          >
            Revert to server stories
          </button>
        </p>
      )}

      <div className="flex flex-col gap-3">
        {stories.map((story, i) => (
          <article
            key={story.id}
            className="rounded-xl border border-zinc-200 p-4 dark:border-zinc-800"
          >
            <div className="flex items-start gap-3">
              <span className="mt-0.5 min-w-6 text-right text-sm font-medium text-zinc-400 tabular-nums">
                {i + 1}
              </span>
              <div className="min-w-0 flex-1">
                <a
                  href={story.url ?? '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm font-semibold leading-snug text-zinc-900 hover:text-violet-600 dark:text-zinc-100 dark:hover:text-violet-400"
                >
                  {story.title}
                </a>
                <p className="mt-1 text-xs text-zinc-500">
                  {story.score} points by {story.by}
                </p>
              </div>
            </div>
          </article>
        ))}
      </div>

      <p className="text-xs tabular-nums text-zinc-400 dark:text-zinc-600">
        {nowStr}
        {' · '}server {elapsedStr(elapsed)} ago
        {' · '}
        {isPastRevalidate ? (
          <span className="text-amber-600 dark:text-amber-400">
            revalidation overdue — next request regenerates
          </span>
        ) : (
          <>ISR refresh in {elapsedStr(remaining)}</>
        )}
      </p>
    </div>
  )
}
