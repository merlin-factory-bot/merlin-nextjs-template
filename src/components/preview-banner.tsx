'use client'

export function PreviewBanner() {
  return (
    <div
      style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 9999 }}
      className="bg-amber-400 text-amber-900 text-sm font-medium text-center py-1.5 px-4"
    >
      Preview Mode — Payments and analytics disabled
    </div>
  )
}
