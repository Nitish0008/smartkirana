export default function NotFound({ onGoHome }) {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-[#f4faf5] px-6 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#e6f6ea] text-[#0e7a28]">
        <i className="fa-solid fa-compass text-3xl" aria-hidden="true" />
      </div>
      <h1 className="mt-4 text-2xl font-extrabold text-slate-900">Page not found</h1>
      <p className="mt-1 text-sm text-slate-500">
        The screen you opened does not exist or may have moved.
      </p>
      <button
        type="button"
        onClick={() => onGoHome?.()}
        className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#0b7a2a] px-5 py-2.5 text-sm font-bold text-white shadow-sm"
      >
        <i className="fa-solid fa-house" aria-hidden="true" />
        Go to Dashboard
      </button>
    </div>
  )
}
