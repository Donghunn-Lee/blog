'use client'

import { Dialog, DialogBackdrop, DialogPanel, DialogTitle } from '@headlessui/react'
import { useState } from 'react'
import Link from './Link'
import DevlogView from './DevlogView'

export interface DevlogEntry {
  series: string
  slug: string
  label: string
  html: string
  raw: string
}

interface Props {
  // The post's dev log entries in order; nothing is rendered when empty
  entries: DevlogEntry[]
}

// "개발 일지" button in the post header and the modal it opens
export default function DevlogButton({ entries }: Props) {
  const [open, setOpen] = useState(false)
  const [current, setCurrent] = useState(0)
  if (entries.length === 0) return null
  const entry = entries[Math.min(current, entries.length - 1)]

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="bg-primary-50 text-primary-700 hover:bg-primary-100 border-primary-200 dark:border-primary-700/60 dark:bg-primary-900/50 dark:text-primary-200 dark:hover:bg-primary-900/70 inline-block rounded-md border px-3 py-1 text-sm font-medium"
      >
        개발 일지
      </button>
      <Dialog open={open} onClose={() => setOpen(false)} className="relative z-60">
        <DialogBackdrop className="fixed inset-0 bg-black/25" />
        <div className="fixed inset-0 flex items-center justify-center p-4">
          {/* Same width as the post body (max-w-3xl); the body scrolls inside the panel */}
          <DialogPanel className="flex max-h-[90dvh] w-full max-w-3xl flex-col rounded-md bg-white shadow-xl dark:bg-gray-950">
            <div className="flex items-start justify-between gap-x-4 border-b border-gray-200 px-4 py-3 sm:px-6 dark:border-gray-700">
              <div className="min-w-0">
                <DialogTitle className="text-sm font-bold text-gray-900 dark:text-gray-100">
                  개발 일지
                </DialogTitle>
                {entries.length > 1 && (
                  <div role="tablist" aria-label="일지 선택" className="mt-2 flex flex-wrap gap-2">
                    {entries.map((e, i) => {
                      const selected = e.slug === entry.slug
                      return (
                        <button
                          key={e.slug}
                          type="button"
                          role="tab"
                          aria-selected={selected}
                          onClick={() => setCurrent(i)}
                          className={`rounded-md border px-2 py-0.5 text-xs font-medium ${
                            selected
                              ? 'border-primary-500 bg-primary-500 dark:border-primary-600 dark:bg-primary-600 text-white'
                              : 'hover:text-primary-500 dark:hover:text-primary-400 border-gray-200 text-gray-500 dark:border-gray-700 dark:text-gray-400'
                          }`}
                        >
                          {e.label}
                        </button>
                      )
                    })}
                  </div>
                )}
              </div>
              <div className="flex shrink-0 items-center gap-x-3">
                <Link
                  href={`/devlog/${entry.series}/${entry.slug}`}
                  className="text-primary-500 hover:text-primary-600 dark:hover:text-primary-400 text-sm font-medium"
                >
                  상세 페이지
                </Link>
                <button
                  type="button"
                  aria-label="닫기"
                  onClick={() => setOpen(false)}
                  className="hover:text-primary-500 dark:hover:text-primary-400 -mr-1 h-7 w-7 p-1 text-gray-500 dark:text-gray-400"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                    <path
                      fillRule="evenodd"
                      d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                      clipRule="evenodd"
                    />
                  </svg>
                </button>
              </div>
            </div>
            <div className="overflow-y-auto px-4 py-5 sm:px-6">
              {/* Keyed so each entry opens in the formatted view */}
              <DevlogView key={entry.slug} html={entry.html} raw={entry.raw} />
            </div>
          </DialogPanel>
        </div>
      </Dialog>
    </>
  )
}
