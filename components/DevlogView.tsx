'use client'

import { useState } from 'react'

interface Props {
  // Rendered markdown; when empty only the raw text is shown and the toggle is hidden
  html: string
  raw: string
}

const toggleButton = (active: boolean) =>
  `rounded-md px-3 py-1 text-sm font-medium ${
    active
      ? 'bg-primary-500 text-white dark:bg-primary-600'
      : 'text-gray-500 hover:text-primary-500 dark:text-gray-400 dark:hover:text-primary-400'
  }`

// Formatted / raw view of one dev log entry
export default function DevlogView({ html, raw }: Props) {
  const [showRaw, setShowRaw] = useState(false)
  const rawOnly = !html
  const text = raw.trim()

  return (
    <div>
      {!rawOnly && (
        <div
          role="group"
          aria-label="보기 방식"
          className="mb-4 inline-flex rounded-lg border border-gray-200 p-0.5 dark:border-gray-700"
        >
          <button
            type="button"
            aria-pressed={!showRaw}
            className={toggleButton(!showRaw)}
            onClick={() => setShowRaw(false)}
          >
            서식
          </button>
          <button
            type="button"
            aria-pressed={showRaw}
            className={toggleButton(showRaw)}
            onClick={() => setShowRaw(true)}
          >
            원문
          </button>
        </div>
      )}
      {rawOnly || showRaw ? (
        <pre className="rounded-md bg-gray-50 p-4 font-mono text-sm leading-6 wrap-anywhere whitespace-pre-wrap text-gray-800 dark:bg-gray-900 dark:text-gray-200">
          {text}
        </pre>
      ) : (
        // Tables come as plain <table> (no TableWrapper as in posts), so let them scroll on their own
        <div
          className="prose prose-neutral dark:prose-invert max-w-none [&_table]:block [&_table]:overflow-x-auto"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      )}
    </div>
  )
}
