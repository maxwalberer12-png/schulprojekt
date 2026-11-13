'use client'

import type {SelectHTMLAttributes} from 'react'
import {AppSelect} from '@/components/AppSelect'

/** Curriculum-specific name, sharing the app-themed selector implementation. */
export function TopicSelect(props: SelectHTMLAttributes<HTMLSelectElement>) {
  return <AppSelect {...props} />
}

