export interface List {
  _id: string
  title: string
  createdAt: Date
  updatedAt: Date
}

export interface Card {
  _id: string
  title: string
  description?: string
  listId: string
  position: number
  createdAt: Date
  updatedAt: Date
}
