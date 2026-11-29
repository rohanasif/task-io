import { type NextRequest, NextResponse } from "next/server"
import clientPromise from "@/lib/mongodb"

export async function GET() {
  try {
    const client = await clientPromise
    const db = client.db("taskio")

    const lists = await db.collection("lists").find({}).sort({ createdAt: 1 }).toArray()

    return NextResponse.json(lists)
  } catch (error) {
    console.error("Error fetching lists:", error)
    const message = error instanceof Error ? error.message : "Failed to fetch lists"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const { title } = await request.json()

    if (!title || typeof title !== "string") {
      return NextResponse.json({ error: "Title is required" }, { status: 400 })
    }

    const client = await clientPromise
    const db = client.db("taskio")

    const newList = {
      title: title.trim(),
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    const result = await db.collection("lists").insertOne(newList)

    return NextResponse.json({
      _id: result.insertedId,
      ...newList,
    })
  } catch (error) {
    console.error("Error creating list:", error)
    return NextResponse.json({ error: "Failed to create list" }, { status: 500 })
  }
}
