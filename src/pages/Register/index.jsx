import { RegisterForm } from './components/RegisterForm'
import { useIsDesktopWeb } from '../../hooks/useMediaQuery'
import { AuthMobileLayout } from '../../layouts/auth/AuthMobileLayout'
import { AuthWebLayout } from '../../layouts/auth/AuthWebLayout'

export default function RegisterPage({ onRegisterSuccess, onGoLogin }) {
  const isDesktopWeb = useIsDesktopWeb()

  if (isDesktopWeb) {
    return (
      <AuthWebLayout
        title="Register your store"
        subtitle="Create your isolated Smart Store workspace in 3 quick steps."
        footer={
          <p>
            Already registered?{' '}
            <button
              type="button"
              onClick={onGoLogin}
              className="cursor-pointer font-semibold text-green-700 hover:underline"
            >
              Sign in here
            </button>
          </p>
        }
      >
        <RegisterForm onSuccess={onRegisterSuccess} />
      </AuthWebLayout>
    )
  }

  return (
    <AuthMobileLayout
      title="Register Store"
      subtitle="Enter your store name, owner name & optional UPI QR."
      showBack
      onBack={onGoLogin}
      showFeatureStrip={false}
      footer={
        <p className="text-[13px] text-slate-600">
          Already have an account?{' '}
          <button
            type="button"
            onClick={onGoLogin}
            className="cursor-pointer font-bold text-[#0e7a28]"
          >
            Sign in
          </button>
        </p>
      }
    >
      <RegisterForm isMobile onSuccess={onRegisterSuccess} />
    </AuthMobileLayout>
  )
}
