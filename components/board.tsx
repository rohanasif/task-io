"use client"

import { useState, useEffect } from "react"
import {
  DndContext,
  type DragEndEvent,
  type DragOverEvent,
  DragOverlay,
  type DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
  closestCorners,
} from "@dnd-kit/core"
import { arrayMove, SortableContext, horizontalListSortingStrategy } from "@dnd-kit/sortable"
import { createPortal } from "react-dom"

import ListContainer from "./list-container"
import Card from "./card"
import AddListButton from "./add-list-button"
import type { List, Card as CardType } from "@/types"

export default function Board() {
  const [lists, setLists] = useState<List[]>([])
  const [cards, setCards] = useState<CardType[]>([])
  const [activeCard, setActiveCard] = useState<CardType | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
  )

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      setError(null)
      const [listsRes, cardsRes] = await Promise.all([fetch("/api/lists"), fetch("/api/cards")])

      const listsData = await listsRes.json()
      const cardsData = await cardsRes.json()

      if (!listsRes.ok || !Array.isArray(listsData)) {
        throw new Error(listsData?.error || "Failed to load lists")
      }
      if (!cardsRes.ok || !Array.isArray(cardsData)) {
        throw new Error(cardsData?.error || "Failed to load cards")
      }

      setLists(listsData)
      setCards(cardsData)
    } catch (err) {
      console.error("Error fetching data:", err)
      setLists([])
      setCards([])
      setError(err instanceof Error ? err.message : "Failed to load board data")
    } finally {
      setLoading(false)
    }
  }

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event
    const card = cards.find((c) => c._id === active.id)
    if (card) {
      setActiveCard(card)
    }
  }

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event
    if (!over) return

    const activeId = active.id
    const overId = over.id

    const activeCard = cards.find((c) => c._id === activeId)
    if (!activeCard) return

    const overCard = cards.find((c) => c._id === overId)
    const overList = lists.find((l) => l._id === overId)

    if (overCard && activeCard.listId !== overCard.listId) {
      setCards((cards) => {
        const activeIndex = cards.findIndex((c) => c._id === activeId)
        const overIndex = cards.findIndex((c) => c._id === overId)

        cards[activeIndex].listId = overCard.listId

        return arrayMove(cards, activeIndex, overIndex)
      })
    } else if (overList && activeCard.listId !== overList._id) {
      setCards((cards) => {
        const activeIndex = cards.findIndex((c) => c._id === activeId)
        cards[activeIndex].listId = overList._id
        return [...cards]
      })
    }
  }

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event
    setActiveCard(null)

    if (!over) return

    const activeCard = cards.find((c) => c._id === active.id)
    if (!activeCard) return

    try {
      await fetch(`/api/cards/${activeCard._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ listId: activeCard.listId }),
      })
    } catch (error) {
      console.error("Error updating card:", error)
      fetchData() // Refresh on error
    }
  }

  const addList = async (title: string) => {
    try {
      const response = await fetch("/api/lists", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title }),
      })
      const newList = await response.json()
      setLists([...lists, newList])
    } catch (error) {
      console.error("Error adding list:", error)
    }
  }

  const updateList = async (id: string, title: string) => {
    try {
      await fetch(`/api/lists/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title }),
      })
      setLists(lists.map((list) => (list._id === id ? { ...list, title } : list)))
    } catch (error) {
      console.error("Error updating list:", error)
    }
  }

  const deleteList = async (id: string) => {
    try {
      await fetch(`/api/lists/${id}`, { method: "DELETE" })
      setLists(lists.filter((list) => list._id !== id))
      setCards(cards.filter((card) => card.listId !== id))
    } catch (error) {
      console.error("Error deleting list:", error)
    }
  }

  const addCard = async (listId: string, title: string, description?: string) => {
    try {
      const response = await fetch("/api/cards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description, listId }),
      })
      const newCard = await response.json()
      setCards([...cards, newCard])
    } catch (error) {
      console.error("Error adding card:", error)
    }
  }

  const updateCard = async (id: string, updates: Partial<CardType>) => {
    try {
      await fetch(`/api/cards/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      })
      setCards(cards.map((card) => (card._id === id ? { ...card, ...updates } : card)))
    } catch (error) {
      console.error("Error updating card:", error)
    }
  }

  const deleteCard = async (id: string) => {
    try {
      await fetch(`/api/cards/${id}`, { method: "DELETE" })
      setCards(cards.filter((card) => card._id !== id))
    } catch (error) {
      console.error("Error deleting card:", error)
    }
  }

  if (loading) {
    return <div className="text-white text-center">Loading...</div>
  }

  if (error) {
    return (
      <div className="mx-auto max-w-lg rounded-lg border border-red-400/40 bg-red-950/40 p-6 text-center text-white">
        <p className="text-lg font-medium">Couldn&apos;t load the board</p>
        <p className="mt-2 text-sm text-red-100/80">{error}</p>
        <p className="mt-3 text-xs text-red-100/60">
          Check that <code className="rounded bg-black/30 px-1">MONGODB_URI</code> is set in Vercel and MongoDB Atlas allows connections from anywhere (or Vercel IPs).
        </p>
        <button
          type="button"
          onClick={() => {
            setLoading(true)
            fetchData()
          }}
          className="mt-4 rounded bg-white/10 px-3 py-1.5 text-sm hover:bg-white/20"
        >
          Retry
        </button>
      </div>
    )
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      <div className="flex gap-6 overflow-x-auto pb-6">
        <SortableContext items={lists.map((l) => l._id)} strategy={horizontalListSortingStrategy}>
          {lists.map((list) => (
            <ListContainer
              key={list._id}
              list={list}
              cards={cards.filter((card) => card.listId === list._id)}
              onUpdateList={updateList}
              onDeleteList={deleteList}
              onAddCard={addCard}
              onUpdateCard={updateCard}
              onDeleteCard={deleteCard}
            />
          ))}
        </SortableContext>

        <AddListButton onAddList={addList} />
      </div>

      {typeof window !== "undefined" &&
        createPortal(<DragOverlay>{activeCard && <Card card={activeCard} />}</DragOverlay>, document.body)}
    </DndContext>
  )
}
