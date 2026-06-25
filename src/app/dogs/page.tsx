import { DogGrid } from './dog-grid'
import { RefreshButton } from './refresh-button'
import { DOG_COUNT } from './constants'

export const revalidate = 60

interface Dog {
  url: string
  breed: string
}

function extractBreed(url: string): string {
  const match = url.match(/\/breeds\/([^/]+)/)
  if (!match) return 'unknown'
  return match[1].replace(/-/g, ' ')
}

async function fetchDogs(): Promise<Dog[]> {
  const res = await fetch(
    `https://dog.ceo/api/breeds/image/random/${DOG_COUNT}`,
  )
  const data = await res.json()
  return (data.message as string[]).map((url: string) => ({
    url,
    breed: extractBreed(url),
  }))
}

export default async function DogsPage() {
  const dogs = await fetchDogs()
  const serverFetchTime = Date.now()

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 px-6 py-12">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Dog API Demo</h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Random dogs from Dog CEO &middot; served via ISR
          </p>
        </div>
        <div className="flex shrink-0 gap-3">
          <RefreshButton />
        </div>
      </div>

      <DogGrid initialDogs={dogs} serverFetchTime={serverFetchTime} />
    </div>
  )
}
