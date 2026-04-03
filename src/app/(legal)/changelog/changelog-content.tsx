'use client'

import ReactMarkdown from 'react-markdown'

export function ChangelogContent({ markdown }: { markdown: string }) {
  return (
    <article className="prose prose-gray max-w-none prose-headings:text-foreground prose-p:text-muted-foreground prose-a:text-foreground prose-strong:text-foreground prose-code:text-foreground prose-code:bg-muted prose-code:rounded prose-code:px-1 prose-code:py-0.5 prose-code:text-sm">
      <ReactMarkdown>{markdown}</ReactMarkdown>
    </article>
  )
}
