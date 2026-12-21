import {
  handleAddMark,
  handleListMarks,
  handleRemoveMark,
} from "@/lib/mark-request"

export async function GET(request: Request) {
  return handleListMarks(request, "listens")
}

export async function POST(request: Request) {
  return handleAddMark(request, "listens")
}

export async function DELETE(request: Request) {
  return handleRemoveMark(request, "listens")
}
