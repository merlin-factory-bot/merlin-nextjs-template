import Link from 'next/link'

export default function AccountDeletedPage() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-white rounded-xl border border-gray-200 p-8 text-center">
        <h1 className="text-2xl font-semibold text-gray-900 mb-3">Account deleted</h1>
        <p className="text-gray-600 mb-2">
          All your data has been removed. A confirmation email has been sent.
        </p>
        <p className="text-sm text-gray-500 mb-6">
          We&apos;re sorry to see you go.
        </p>
        <Link
          href="/"
          className="inline-block px-4 py-2 rounded-lg bg-gray-900 text-white text-sm font-medium hover:bg-gray-700"
        >
          Return to homepage
        </Link>
      </div>
    </div>
  )
}
