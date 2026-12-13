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

// heroicons outline document-text
function NoteIcon({ className }: { className: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      aria-hidden="true"
      className={className}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z"
      />
    </svg>
  )
}

// "개발 일지" button at the top right of the post body and the modal it opens
export default function DevlogButton({ entries }: Props) {
  const [open, setOpen] = useState(false)
  const [current, setCurrent] = useState(0)
  if (entries.length === 0) return null
  const entry = entries[Math.min(current, entries.length - 1)]

  return (
    <>
      {/* Icon only below sm; the label and entry count appear from sm */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={entries.length > 1 ? `개발 일지 ${entries.length}개 열기` : '개발 일지 열기'}
        className="hover:border-primary-500 hover:text-primary-500 dark:hover:border-primary-400 dark:hover:text-primary-400 inline-flex items-center gap-x-1.5 rounded-md border border-gray-300 bg-white px-2.5 py-1.5 text-sm font-medium text-gray-700 shadow-xs dark:border-gray-600 dark:bg-gray-900 dark:text-gray-200"
      >
        <NoteIcon className="h-5 w-5" />
        <span className="hidden sm:inline">개발 일지</span>
        {entries.length > 1 && (
          <span className="rounded-full bg-gray-100 px-1.5 text-xs text-gray-600 dark:bg-gray-800 dark:text-gray-300">
            {entries.length}
          </span>
        )}
      </button>
      <Dialog open={open} onClose={() => setOpen(false)} className="relative z-60">
        <DialogBackdrop className="fixed inset-0 bg-black/25" />
        <div className="fixed inset-0 flex items-center justify-center p-4">
          {/* Same width as the post body (max-w-3xl); the body scrolls inside the panel */}
          <DialogPanel className="flex max-h-[90dvh] w-full max-w-3xl flex-col rounded-md bg-white shadow-xl dark:bg-gray-950">
            <div className="flex items-start justify-between gap-x-4 border-b border-gray-200 px-4 py-3 sm:px-6 dark:border-gray-700">
              <div className="min-w-0">
                <DialogTitle className="flex items-center gap-x-1.5 text-sm font-bold text-gray-900 dark:text-gray-100">
                  <NoteIcon className="h-5 w-5" />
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
