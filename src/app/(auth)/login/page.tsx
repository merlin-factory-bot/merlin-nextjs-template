import { LoginButton } from '@/components/auth/login-button'

export default function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="w-full max-w-sm p-8 bg-white rounded-xl shadow-sm border border-gray-200">
        <h1 className="text-2xl font-semibold text-gray-900 mb-2">Sign in</h1>
        <p className="text-sm text-gray-500 mb-8">Choose a provider to continue</p>
        <div className="flex flex-col gap-3">
          <LoginButton provider="google" label="Continue with Google" />
          <LoginButton provider="apple" label="Continue with Apple" />
          <LoginButton provider="facebook" label="Continue with Facebook" />
        </div>
      </div>
    </div>
  )
}
