import { allDevlogs } from 'contentlayer/generated'
import DevlogView from '@/components/DevlogView'
import Link from '@/components/Link'
import seriesData from '@/data/seriesData'
import { genPageMetadata } from 'app/seo'
import { Metadata } from 'next'
import { notFound } from 'next/navigation'

export async function generateMetadata(props: {
  params: Promise<{ series: string; slug: string }>
}): Promise<Metadata | undefined> {
  const params = await props.params
  const entry = allDevlogs.find((d) => d.series === params.series && d.slug === params.slug)
  const seriesTitle = seriesData.find((s) => s.slug === params.series)?.title
  if (!entry || !seriesTitle) {
    return
  }
  return genPageMetadata({
    title: `[${entry.label}] ${entry.title} — ${seriesTitle} 개발 일지`,
    description: `${seriesTitle} 개발 일지 ${entry.label} · ${entry.dateText}`,
  })
}

export const generateStaticParams = async () => {
  return allDevlogs.map((d) => ({ series: d.series, slug: d.slug }))
}

export default async function DevlogEntryPage(props: {
  params: Promise<{ series: string; slug: string }>
}) {
  const params = await props.params
  const entry = allDevlogs.find((d) => d.series === params.series && d.slug === params.slug)
  const seriesTitle = seriesData.find((s) => s.slug === params.series)?.title
  if (!entry || !seriesTitle) {
    return notFound()
  }

  return (
    <article className="mx-auto max-w-3xl">
      <nav className="flex flex-wrap justify-between gap-x-6 gap-y-2 pt-6 pb-6 text-sm font-medium">
        <Link
          href={`/devlog/${entry.series}`}
          className="text-primary-500 hover:text-primary-600 dark:hover:text-primary-400"
          aria-label={`${seriesTitle} 개발 일지 목록으로`}
        >
          &larr; {seriesTitle} 개발 일지 목록
        </Link>
        {entry.post && (
          <Link
            href={`/blog/${entry.series}/${entry.post}`}
            className="text-primary-500 hover:text-primary-600 dark:hover:text-primary-400"
          >
            블로그 글 보기
          </Link>
        )}
      </nav>
      <div className="border-t border-gray-200 pt-8 pb-8 dark:border-gray-700">
        <DevlogView html={entry.body.html} raw={entry.body.raw} />
      </div>
    </article>
  )
}
