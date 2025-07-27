import { type NextRequest, NextResponse } from "next/server"
import clientPromise from "@/lib/mongodb"
import { ObjectId } from "mongodb"

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const updates = await request.json()

    const client = await clientPromise
    const db = client.db("taskio")

    const updateData: any = {
      updatedAt: new Date(),
    }

    if (updates.title) updateData.title = updates.title.trim()
    if (updates.description !== undefined) {
      updateData.description = updates.description?.trim() || undefined
    }
    if (updates.listId) updateData.listId = updates.listId
    if (updates.position !== undefined) updateData.position = updates.position

    const result = await db.collection("cards").updateOne({ _id: new ObjectId(params.id) }, { $set: updateData })

    if (result.matchedCount === 0) {
      return NextResponse.json({ error: "Card not found" }, { status: 404 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error updating card:", error)
    return NextResponse.json({ error: "Failed to update card" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const client = await clientPromise
    const db = client.db("taskio")

    const result = await db.collection("cards").deleteOne({
      _id: new ObjectId(params.id),
    })

    if (result.deletedCount === 0) {
      return NextResponse.json({ error: "Card not found" }, { status: 404 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error deleting card:", error)
    return NextResponse.json({ error: "Failed to delete card" }, { status: 500 })
  }
}
