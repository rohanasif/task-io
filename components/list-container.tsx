"use client"

import { useState } from "react"
import { useSortable } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable"
import { useDroppable } from "@dnd-kit/core"
import { MoreHorizontal, Plus, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import Card from "./card"
import type { List, Card as CardType } from "@/types"

interface ListContainerProps {
  list: List
  cards: CardType[]
  onUpdateList: (id: string, title: string) => void
  onDeleteList: (id: string) => void
  onAddCard: (listId: string, title: string, description?: string) => void
  onUpdateCard: (id: string, updates: Partial<CardType>) => void
  onDeleteCard: (id: string) => void
}

export default function ListContainer({
  list,
  cards,
  onUpdateList,
  onDeleteList,
  onAddCard,
  onUpdateCard,
  onDeleteCard,
}: ListContainerProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [title, setTitle] = useState(list.title)
  const [isAddingCard, setIsAddingCard] = useState(false)
  const [newCardTitle, setNewCardTitle] = useState("")
  const [newCardDescription, setNewCardDescription] = useState("")

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: list._id,
    data: {
      type: "List",
      list,
    },
  })

  const { setNodeRef: setDroppableRef } = useDroppable({
    id: list._id,
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  const handleTitleSubmit = () => {
    if (title.trim() && title !== list.title) {
      onUpdateList(list._id, title.trim())
    }
    setIsEditing(false)
  }

  const handleAddCard = () => {
    if (newCardTitle.trim()) {
      onAddCard(list._id, newCardTitle.trim(), newCardDescription.trim() || undefined)
      setNewCardTitle("")
      setNewCardDescription("")
      setIsAddingCard(false)
    }
  }

  if (isDragging) {
    return (
      <div
        ref={setNodeRef}
        style={style}
        className="w-80 h-96 bg-gray-100/50 border-2 border-dashed border-gray-300 rounded-lg"
      />
    )
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="flex-shrink-0 w-80 bg-gray-100 rounded-lg p-4 max-h-[calc(100vh-200px)] flex flex-col"
    >
      <div className="flex items-center justify-between mb-4" {...attributes} {...listeners}>
        {isEditing ? (
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onBlur={handleTitleSubmit}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleTitleSubmit()
              if (e.key === "Escape") {
                setTitle(list.title)
                setIsEditing(false)
              }
            }}
            className="font-semibold text-gray-800 bg-transparent border-none p-0 h-auto focus-visible:ring-0"
            autoFocus
          />
        ) : (
          <h3
            className="font-semibold text-gray-800 cursor-pointer hover:bg-gray-200 px-2 py-1 rounded"
            onClick={() => setIsEditing(true)}
          >
            {list.title}
          </h3>
        )}

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => setIsEditing(true)}>Edit List</DropdownMenuItem>
            <DropdownMenuItem onClick={() => onDeleteList(list._id)} className="text-red-600">
              Delete List
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div ref={setDroppableRef} className="flex-1 overflow-y-auto space-y-3 min-h-[100px]">
        <SortableContext items={cards.map((c) => c._id)} strategy={verticalListSortingStrategy}>
          {cards.map((card) => (
            <Card key={card._id} card={card} onUpdate={onUpdateCard} onDelete={onDeleteCard} />
          ))}
        </SortableContext>
      </div>

      {isAddingCard ? (
        <div className="mt-4 space-y-2">
          <Input
            placeholder="Enter card title..."
            value={newCardTitle}
            onChange={(e) => setNewCardTitle(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault()
                handleAddCard()
              }
              if (e.key === "Escape") {
                setIsAddingCard(false)
                setNewCardTitle("")
                setNewCardDescription("")
              }
            }}
            autoFocus
          />
          <Textarea
            placeholder="Enter description (optional)..."
            value={newCardDescription}
            onChange={(e) => setNewCardDescription(e.target.value)}
            className="min-h-[60px]"
          />
          <div className="flex gap-2">
            <Button onClick={handleAddCard} size="sm">
              Add Card
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setIsAddingCard(false)
                setNewCardTitle("")
                setNewCardDescription("")
              }}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>
      ) : (
        <Button
          variant="ghost"
          className="mt-4 justify-start text-gray-600 hover:bg-gray-200"
          onClick={() => setIsAddingCard(true)}
        >
          <Plus className="h-4 w-4 mr-2" />
          Add a card
        </Button>
      )}
    </div>
  )
}
