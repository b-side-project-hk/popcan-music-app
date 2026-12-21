import { handleAddMark, handleRemoveMark } from "@/lib/mark-request"

export async function POST(request: Request) {
  return handleAddMark(request, "listens")
}

export async function DELETE(request: Request) {
  return handleRemoveMark(request, "listens")
}
