import type { Metadata } from 'next'
import { LiveRoomPlayerClient } from '@/components/liveRoom/LiveRoomPlayerClient'

export const metadata: Metadata = {
  title: 'Mitspielen · Klassenraum Live',
  robots: { index: false, follow: false },
}

export default function LernraumBeitretenPage() {
  return <LiveRoomPlayerClient />
}
