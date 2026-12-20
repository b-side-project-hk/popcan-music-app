import Image from "next/image"

export function Logo() {
  return (
    <div className="flex items-center text-[36px] leading-none font-semibold tracking-[-0.02em] text-am-label">
      <Image
        src="/logo.svg"
        alt=""
        width={60}
        height={60}
        className="-mr-1.5"
      />
      PopCan
    </div>
  )
}
