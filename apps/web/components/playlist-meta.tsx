function PlaylistMeta({
  creator,
  songCount,
}: {
  creator: string
  songCount: number
}) {
  return (
    <p className="flex items-center gap-x-1.5 text-[12.5px] leading-[16px] text-am-secondary-label">
      <span className="truncate">{creator}</span>
      <span aria-hidden="true">·</span>
      <span className="shrink-0">{songCount} songs</span>
    </p>
  )
}

export { PlaylistMeta }
