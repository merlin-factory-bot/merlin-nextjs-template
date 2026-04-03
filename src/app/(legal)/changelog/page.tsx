import fs from 'fs'
import path from 'path'
import type { Metadata } from 'next'
import { ChangelogContent } from './changelog-content'
import { config } from '@/product.config'

export const metadata: Metadata = {
  title: `Changelog — ${config.name}`,
  description: `See what's new in ${config.name}. Release notes, new features, and improvements.`,
}

export default function ChangelogPage() {
  let markdown = ''
  try {
    const filePath = path.join(process.cwd(), 'CHANGELOG.md')
    markdown = fs.readFileSync(filePath, 'utf-8')
  } catch {
    markdown = '# Changelog\n\nNo releases yet. Check back soon!'
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <ChangelogContent markdown={markdown} />
    </div>
  )
}
