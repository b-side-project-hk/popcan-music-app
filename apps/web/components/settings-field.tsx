const FIELD_CLASS =
  "h-11 rounded-lg border-none bg-am-fill px-3.5 text-[14px] text-am-label shadow-none placeholder:text-am-secondary-label focus-visible:ring-0 aria-invalid:ring-1"

function SettingsError({ message }: { message?: string }) {
  if (!message) return null
  return (
    <span role="alert" className="text-[12.5px] text-destructive">
      {message}
    </span>
  )
}

export { FIELD_CLASS, SettingsError }
