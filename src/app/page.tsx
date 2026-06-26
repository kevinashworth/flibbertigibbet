import Link from 'next/link'

export default function Home() {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center gap-12 px-6">
      <h1 className="text-4xl font-bold tracking-tight">Flibbertigibbet</h1>
      <p className="max-w-md text-center text-zinc-500 dark:text-zinc-400">
        Flibbertigibbet is a playground for noodling on Next.js features like ISR and PPR. Call me a will-o’-the-wisp if you want, but sometimes I like to play around with code.
      </p>
      <nav className="flex flex-col gap-4 sm:flex-row">
        <Link
          href="/posts"
          className="rounded-lg bg-violet-600 px-6 py-3 text-sm font-medium text-white transition hover:bg-violet-500 dark:bg-violet-500 dark:hover:bg-violet-400"
        >
          JSONPlaceholder Posts &rarr;
        </Link>
        <Link
          href="/dogs"
          className="rounded-lg bg-violet-600 px-6 py-3 text-sm font-medium text-white transition hover:bg-violet-500 dark:bg-violet-500 dark:hover:bg-violet-400"
        >
          Random Dogs &rarr;
        </Link>
        <Link
          href="/news"
          className="rounded-lg bg-violet-600 px-6 py-3 text-sm font-medium text-white transition hover:bg-violet-500 dark:bg-violet-500 dark:hover:bg-violet-400"
        >
          Hacker News &rarr;
        </Link>
      </nav>
    </div>
  )
}
