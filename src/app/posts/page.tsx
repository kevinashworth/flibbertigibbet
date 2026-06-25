import Link from 'next/link'
import { RefreshButton } from './refresh-button'

export const revalidate = 60

interface Post {
  userId: number
  id: number
  title: string
  body: string
}

export default async function PostsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>
}) {
  const { page: pageStr } = await searchParams
  const page = Math.max(1, Number(pageStr) || 1)
  const limit = 5

  const res = await fetch(
    `https://jsonplaceholder.typicode.com/posts?_page=${page}&_limit=${limit}`,
  )
  const posts: Post[] = await res.json()
  const total = Number(res.headers.get('X-Total-Count')) || 100
  const totalPages = Math.ceil(total / limit)

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-8 px-6 py-12">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">JSONPlaceholder</h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Posts &middot; Page {page} of {totalPages}
          </p>
        </div>
        <RefreshButton />
      </div>

      <div className="flex flex-col gap-4">
        {posts.map((post) => (
          <article
            key={post.id}
            className="rounded-xl border border-zinc-200 p-5 dark:border-zinc-800"
          >
            <span className="text-xs font-medium text-zinc-400">#{post.id}</span>
            <h2 className="mt-1 text-lg font-semibold capitalize leading-snug">
              {post.title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              {post.body}
            </p>
          </article>
        ))}
      </div>

      <div className="flex items-center justify-center gap-4 pt-4">
        {page > 1 ? (
          <Link
            href={`/posts?page=${page - 1}`}
            className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium transition hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-900"
          >
            &larr; Previous
          </Link>
        ) : (
          <span className="rounded-lg border border-transparent px-4 py-2 text-sm font-medium text-zinc-300 dark:text-zinc-700">
            &larr; Previous
          </span>
        )}

        <span className="text-xs tabular-nums text-zinc-400">
          {page} / {totalPages}
        </span>

        {page < totalPages ? (
          <Link
            href={`/posts?page=${page + 1}`}
            className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium transition hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-900"
          >
            Next &rarr;
          </Link>
        ) : (
          <span className="rounded-lg border border-transparent px-4 py-2 text-sm font-medium text-zinc-300 dark:text-zinc-700">
            Next &rarr;
          </span>
        )}
      </div>
    </div>
  )
}
