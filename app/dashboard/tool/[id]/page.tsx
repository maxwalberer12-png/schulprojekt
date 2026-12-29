import { Suspense } from 'react'
import { notFound } from 'next/navigation'
import { TOOLS } from '@/config/tools.config'
import ToolDetailClient from '@/components/dashboard/ToolDetailClient'
import type { Metadata } from 'next'

interface Props {
  params: { id: string }
}

function getActiveToolById(id: string) {
  return TOOLS.find(tool => tool.id === id)
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const tool = getActiveToolById(params.id)
  if (!tool) return { title: 'Tool nicht gefunden' }
  return { title: `${tool.name} – Schul-Assistent` }
}

export default function ToolPage({ params }: Props) {
  const tool = getActiveToolById(params.id)
  if (!tool) notFound()

  return (
    <Suspense fallback={null}>
      <ToolDetailClient tool={tool} />
    </Suspense>
  )
}
