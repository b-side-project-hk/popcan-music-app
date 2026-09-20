import { Button } from "@workspace/ui/components/button"

function AddIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" className="shrink-0">
      <path
        d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect width="14" height="14" x="8" y="8" rx="3" ry="3" fill="currentColor" />
      <line x1="15" x2="15" y1="12" y2="18" className="stroke-am-red" strokeWidth="2.25" strokeLinecap="round" />
      <line x1="12" x2="18" y1="15" y2="15" className="stroke-am-red" strokeWidth="2.25" strokeLinecap="round" />
    </svg>
  )
}

function AddButton() {
  return (
    <Button
      type="button"
      aria-label="Add"
      className="fixed right-6 bottom-6 z-40 h-12 w-fit gap-2 rounded-full bg-am-red px-6 text-[16px] font-semibold text-white shadow-lg hover:bg-am-red/90"
    >
      <AddIcon />
      Add
    </Button>
  )
}

export { AddButton }
