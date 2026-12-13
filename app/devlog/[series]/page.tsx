import { allDevlogs } from 'contentlayer/generated'
import DevlogListLayout from '@/layouts/DevlogListLayout'
import seriesData from '@/data/seriesData'
import devlogIntro from '@/data/devlogData'
import { genPageMetadata } from 'app/seo'
import { Metadata } from 'next'
import { notFound } from 'next/navigation'

// Series that have dev log entries, in seriesData order
const devlogSeries = seriesData.filter((s) => allDevlogs.some((d) => d.series === s.slug))

export async function generateMetadata(props: {
  params: Promise<{ series: string }>
}): Promise<Metadata | undefined> {
  const params = await props.params
  const series = devlogSeries.find((s) => s.slug === params.series)
  if (!series) {
    return
  }
  return genPageMetadata({
    title: `${series.title} 개발 일지`,
    description: `${series.title} 작업 세션마다 남긴 개발 일지`,
  })
}

export const generateStaticParams = async () => {
  return devlogSeries.map((s) => ({ series: s.slug }))
}

export default async function DevlogSeriesPage(props: { params: Promise<{ series: string }> }) {
  const params = await props.params
  const series = devlogSeries.find((s) => s.slug === params.series)
  if (!series) {
    return notFound()
  }
  // Only what the rows show; bodies stay on the detail pages
  const entries = allDevlogs
    .filter((d) => d.series === series.slug)
    .sort((a, b) => a.order - b.order)
    .map(({ slug, dateText, label, title }) => ({ slug, dateText, label, title }))

  return (
    <DevlogListLayout
      series={series}
      seriesList={devlogSeries}
      intro={devlogIntro[series.slug] ?? []}
      entries={entries}
    />
  )
}
