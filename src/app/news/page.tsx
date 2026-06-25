import { NewsList } from './news-list'
import { RefreshButton } from './refresh-button'
import { STORY_COUNT } from './constants'

export const revalidate = 30

interface Story {
  id: number
  title: string
  url: string | null
  score: number
  by: string
}

async function fetchStory(id: number): Promise<Story | null> {
  try {
    const res = await fetch(
      `https://hacker-news.firebaseio.com/v0/item/${id}.json`,
    )
    const data = await res.json()
    if (!data || data.type !== 'story') return null
    return {
      id: data.id,
      title: data.title,
      url: data.url || `https://news.ycombinator.com/item?id=${data.id}`,
      score: data.score ?? 0,
      by: data.by ?? 'unknown',
    }
  } catch {
    return null
  }
}

async function fetchTopStories(): Promise<Story[]> {
  const res = await fetch(
    'https://hacker-news.firebaseio.com/v0/topstories.json',
  )
  const ids: number[] = await res.json()
  const batch = ids.slice(0, STORY_COUNT)
  const stories = await Promise.all(batch.map(fetchStory))
  return stories.filter((s): s is Story => s !== null)
}

export default async function NewsPage() {
  const stories = await fetchTopStories()
  const serverFetchTime = Date.now()

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 px-6 py-12">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Hacker News</h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Top stories &middot; revalidates every 30s
          </p>
        </div>
        <div className="flex shrink-0 gap-3">
          <RefreshButton />
        </div>
      </div>

      <NewsList initialStories={stories} serverFetchTime={serverFetchTime} />
    </div>
  )
}
