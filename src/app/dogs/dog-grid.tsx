'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { DOG_COUNT } from './constants'

const REVALIDATE = 60

interface Dog {
  url: string
  breed: string
}

export function DogGrid({
  initialDogs,
  serverFetchTime,
}: {
  initialDogs: Dog[]
  serverFetchTime: number
}) {
  const [dogs, setDogs] = useState(initialDogs)
  const [clientFetchTime, setClientFetchTime] = useState<number | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [now, setNow] = useState(Date.now)
  const serverDogs = useRef(initialDogs)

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
  const serverStr = new Date(serverFetchTime).toLocaleTimeString()

  async function fetchNextBatch() {
    setIsLoading(true)
    try {
      const res = await fetch(
        `https://dog.ceo/api/breeds/image/random/${DOG_COUNT}`,
      )
      const data = await res.json()
      const urls: string[] = data.message
      const nextDogs: Dog[] = urls.map((url) => ({
        url,
        breed: extractBreed(url),
      }))
      setDogs(nextDogs)
      setClientFetchTime(Date.now())
    } finally {
      setIsLoading(false)
    }
  }

  function showServerDogs() {
    setDogs(serverDogs.current)
    setClientFetchTime(null)
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-3">
        <button
          onClick={fetchNextBatch}
          disabled={isLoading}
          className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-violet-500 disabled:opacity-50 dark:bg-violet-500 dark:hover:bg-violet-400"
        >
          {isLoading ? 'Fetching...' : 'Next Batch'}
        </button>

        {clientFetchTime && (
          <button
            onClick={showServerDogs}
            className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium transition hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-900"
          >
            Show Server Dogs
          </button>
        )}
      </div>

      {clientFetchTime && (
        <p className="text-xs text-zinc-500">
          Showing client-fetched batch from {new Date(clientFetchTime).toLocaleTimeString()}.
          <button
            onClick={showServerDogs}
            className="ml-1 underline hover:text-zinc-700 dark:hover:text-zinc-300"
          >
            Revert to server dogs
          </button>
        </p>
      )}

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {dogs.map((dog, i) => (
          <div
            key={`${dog.url}-${i}`}
            className="group overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-800"
          >
            <div className="relative aspect-square overflow-hidden bg-zinc-100 dark:bg-zinc-900">
              <Image
                src={dog.url}
                alt={dog.breed}
                fill
                className="object-cover transition duration-300 group-hover:scale-105"
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              />
            </div>
            <div className="px-3 py-2">
              <p className="text-xs font-medium capitalize text-zinc-500 dark:text-zinc-400">
                {dog.breed}
              </p>
            </div>
          </div>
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

function extractBreed(url: string): string {
  const match = url.match(/\/breeds\/([^/]+)/)
  if (!match) return 'unknown'
  return match[1].replace(/-/g, ' ')
}
