import { handleAddMark, handleRemoveMark } from "@/lib/mark-request"

export async function POST(request: Request) {
  return handleAddMark(request, "likes")
}

export async function DELETE(request: Request) {
  return handleRemoveMark(request, "likes")
}
