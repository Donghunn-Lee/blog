import Link from '@/components/Link'

export interface DevlogRow {
  slug: string
  dateText: string
  label: string
  title: string
}

interface DevlogSeries {
  slug: string
  title: string
}

interface Props {
  series: DevlogSeries
  // Series that have dev logs, for the sidebar
  seriesList: DevlogSeries[]
  // Head quotes of the public draft, one array of lines per blockquote
  intro: string[][]
  entries: DevlogRow[]
}

// /devlog/<series>/ — same shape as ListLayoutWithTags (sidebar from sm, a row under the title below)
export default function DevlogListLayout({ series, seriesList, intro, entries }: Props) {
  return (
    <div>
      <div className="pt-6 pb-6">
        <h1 className="text-3xl leading-9 font-extrabold tracking-tight text-gray-900 sm:text-4xl sm:leading-10 dark:text-gray-100">
          {series.title} 개발 일지
        </h1>
        <div className="mt-4 space-y-3 border-l-4 border-gray-200 pl-4 text-base text-gray-500 dark:border-gray-700 dark:text-gray-400">
          {intro.map((block, i) => (
            <blockquote key={i} className="space-y-1">
              {block.map((line, j) => (
                <p key={j}>{line}</p>
              ))}
            </blockquote>
          ))}
        </div>
        <p className="mt-4 flex gap-x-2 text-base font-medium">
          <Link
            href={`/blog/${series.slug}`}
            className="text-primary-500 hover:text-primary-600 dark:hover:text-primary-400"
          >
            {series.title} 글 목록
          </Link>
          <span className="text-gray-400 dark:text-gray-500">·</span>
          <span className="text-gray-500 dark:text-gray-400">{entries.length}개 항목</span>
        </p>
      </div>
      <ul className="no-scrollbar -mt-2 flex gap-x-4 overflow-x-auto pb-4 text-sm whitespace-nowrap sm:hidden">
        {seriesList.map((s) =>
          s.slug === series.slug ? (
            <li key={s.slug} className="text-primary-500 font-bold">
              {s.title}
            </li>
          ) : (
            <li key={s.slug}>
              <Link
                href={`/devlog/${s.slug}`}
                className="hover:text-primary-500 dark:hover:text-primary-500 font-medium text-gray-500 dark:text-gray-300"
              >
                {s.title}
              </Link>
            </li>
          )
        )}
      </ul>
      <div className="flex sm:space-x-12">
        <div className="hidden h-full max-h-screen max-w-[280px] min-w-[280px] flex-wrap overflow-auto rounded-sm bg-gray-50 pt-5 shadow-md sm:flex dark:bg-gray-900 dark:shadow-none">
          <div className="px-6 py-4">
            <h3 className="font-bold text-gray-700 dark:text-gray-300">개발 일지</h3>
            <ul>
              {seriesList.map((s) => (
                <li key={s.slug} className="my-3">
                  {s.slug === series.slug ? (
                    <h3 className="text-primary-500 inline px-3 py-2 text-sm font-bold">
                      {s.title}
                    </h3>
                  ) : (
                    <Link
                      href={`/devlog/${s.slug}`}
                      className="hover:text-primary-500 dark:hover:text-primary-500 px-3 py-2 text-sm font-medium text-gray-500 dark:text-gray-300"
                      aria-label={`${s.title} 개발 일지 보기`}
                    >
                      {s.title}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>
        <ul className="min-w-0 flex-1 divide-y divide-gray-200 dark:divide-gray-700">
          {entries.map((entry) => (
            <li key={entry.slug}>
              <Link
                href={`/devlog/${series.slug}/${entry.slug}`}
                className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5 px-2 py-2.5 hover:bg-gray-50 sm:flex-nowrap dark:hover:bg-gray-900"
              >
                <span className="shrink-0 text-sm text-gray-500 tabular-nums dark:text-gray-400">
                  {entry.dateText}
                </span>
                <span className="shrink-0 text-sm font-semibold text-gray-900 dark:text-gray-100">
                  {entry.label}
                </span>
                <span className="min-w-0 text-base text-gray-900 dark:text-gray-100">
                  {entry.title}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
