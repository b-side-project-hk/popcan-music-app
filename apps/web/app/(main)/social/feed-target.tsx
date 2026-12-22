import Link from "next/link"

// The thing an item is about: a picture and up to two lines, as one link.
function FeedTarget({
  href,
  picture,
  title,
  subtitle,
}: {
  href: string
  picture: React.ReactNode
  title: string
  subtitle?: string
}) {
  return (
    <Link
      href={href}
      className="group mt-2.5 flex w-fit max-w-full items-center gap-3"
    >
      {picture}
      <span className="min-w-0">
        <span className="block truncate text-[13.5px] font-semibold text-am-label group-hover:underline">
          {title}
        </span>
        {subtitle ? (
          <span className="block truncate text-[13px] text-am-secondary-label">
            {subtitle}
          </span>
        ) : null}
      </span>
    </Link>
  )
}

export { FeedTarget }
