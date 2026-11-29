import { type NextRequest, NextResponse } from "next/server"
import clientPromise from "@/lib/mongodb"

export async function GET() {
  try {
    const client = await clientPromise
    const db = client.db("taskio")

    const cards = await db.collection("cards").find({}).sort({ position: 1, createdAt: 1 }).toArray()

    return NextResponse.json(cards)
  } catch (error) {
    console.error("Error fetching cards:", error)
    const message = error instanceof Error ? error.message : "Failed to fetch cards"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const { title, description, listId } = await request.json()

    if (!title || typeof title !== "string" || !listId) {
      return NextResponse.json({ error: "Title and listId are required" }, { status: 400 })
    }

    const client = await clientPromise
    const db = client.db("taskio")

    // Get the highest position in the list
    const lastCard = await db.collection("cards").findOne({ listId }, { sort: { position: -1 } })

    const newCard = {
      title: title.trim(),
      description: description?.trim() || undefined,
      listId,
      position: (lastCard?.position || 0) + 1,
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    const result = await db.collection("cards").insertOne(newCard)

    return NextResponse.json({
      _id: result.insertedId,
      ...newCard,
    })
  } catch (error) {
    console.error("Error creating card:", error)
    return NextResponse.json({ error: "Failed to create card" }, { status: 500 })
  }
}
