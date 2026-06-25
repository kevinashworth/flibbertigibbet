'use client'

import { usePathname } from 'next/navigation'

export function HomeLink() {
  const pathname = usePathname()
  const isHome = pathname === '/'

  return (
    <a
      href="/"
      className="text-sm font-medium text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
    >
      {isHome ? 'Home' : '\u2190 Home'}
    </a>
  )
}
