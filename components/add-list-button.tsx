"use client"

import { useState } from "react"
import { Plus, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

interface AddListButtonProps {
  onAddList: (title: string) => void
}

export default function AddListButton({ onAddList }: AddListButtonProps) {
  const [isAdding, setIsAdding] = useState(false)
  const [title, setTitle] = useState("")

  const handleSubmit = () => {
    if (title.trim()) {
      onAddList(title.trim())
      setTitle("")
      setIsAdding(false)
    }
  }

  const handleCancel = () => {
    setTitle("")
    setIsAdding(false)
  }

  if (isAdding) {
    return (
      <div className="flex-shrink-0 w-80 bg-gray-100 rounded-lg p-4">
        <Input
          placeholder="Enter list title..."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleSubmit()
            if (e.key === "Escape") handleCancel()
          }}
          className="mb-3"
          autoFocus
        />
        <div className="flex gap-2">
          <Button onClick={handleSubmit} size="sm">
            Add List
          </Button>
          <Button variant="ghost" size="sm" onClick={handleCancel}>
            <X className="h-4 w-4" />
          </Button>
        </div>
      </div>
    )
  }

  return (
    <Button
      variant="ghost"
      className="flex-shrink-0 w-80 h-fit bg-white/20 hover:bg-white/30 text-white border-2 border-dashed border-white/30 hover:border-white/50 justify-start"
      onClick={() => setIsAdding(true)}
    >
      <Plus className="h-4 w-4 mr-2" />
      Add another list
    </Button>
  )
}
