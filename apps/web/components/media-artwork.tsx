function MediaArtwork({
  gradient,
  className,
}: {
  gradient: string
  className?: string
}) {
  return (
    <div
      className={`relative aspect-square w-full max-w-[230px] shrink-0 overflow-hidden rounded-[14px] shadow-[0_8px_24px_rgba(0,0,0,0.16)] ${className ?? ""}`}
      style={{ backgroundImage: gradient }}
    >
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(120% 90% at 68% 18%, rgba(255,255,255,0.30), transparent 55%), radial-gradient(90% 80% at 18% 92%, rgba(0,0,0,0.4), transparent 60%)",
        }}
      />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.14)_1px,transparent_0)] bg-[length:7px_7px] opacity-30" />
    </div>
  )
}

export { MediaArtwork }
