"use client"

import React, { useState, useRef, useCallback } from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Plus, X, GripVertical } from "lucide-react"

interface Tag {
  id: string
  text: string
  x: number
  y: number
  color: string
}

const colors = [
  "bg-blue-500",
  "bg-green-500",
  "bg-yellow-500",
  "bg-red-500",
  "bg-purple-500",
  "bg-pink-500",
  "bg-indigo-500",
  "bg-orange-500",
  "bg-teal-500",
  "bg-cyan-500",
]

const initialDestinations = [
  "東京駅",
  "新宿駅",
  "渋谷駅",
  "池袋駅",
  "品川駅",
  "上野駅",
  "秋葉原駅",
  "有楽町駅",
  "新橋駅",
  "浜松町駅",
]

export default function DestinationBoard() {
  const [tags, setTags] = useState<Tag[]>(() =>
    initialDestinations.map((dest, index) => ({
      id: `tag-${index}`,
      text: dest,
      x: 50 + (index % 5) * 200,
      y: 100 + Math.floor(index / 5) * 100,
      color: colors[index % colors.length],
    })),
  )

  const [editingId, setEditingId] = useState<string | null>(null)
  const [editText, setEditText] = useState("")
  const [draggedTag, setDraggedTag] = useState<Tag | null>(null)
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 })
  const boardRef = useRef<HTMLDivElement>(null)

  const handleTagClick = (tag: Tag) => {
    setEditingId(tag.id)
    setEditText(tag.text)
  }

  const handleEditSubmit = () => {
    if (editingId && editText.trim()) {
      setTags((prev) => prev.map((tag) => (tag.id === editingId ? { ...tag, text: editText.trim() } : tag)))
    }
    setEditingId(null)
    setEditText("")
  }

  const handleEditCancel = () => {
    setEditingId(null)
    setEditText("")
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleEditSubmit()
    } else if (e.key === "Escape") {
      handleEditCancel()
    }
  }

  const addNewTag = () => {
    const newTag: Tag = {
      id: `tag-${Date.now()}`,
      text: "新しい行き先",
      x: 100,
      y: 150,
      color: colors[Math.floor(Math.random() * colors.length)],
    }
    setTags((prev) => [...prev, newTag])
  }

  const deleteTag = (id: string) => {
    setTags((prev) => prev.filter((tag) => tag.id !== id))
  }

  const handleMouseDown = (e: React.MouseEvent, tag: Tag) => {
    if (editingId) return

    const rect = e.currentTarget.getBoundingClientRect()
    setDragOffset({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    })
    setDraggedTag(tag)
  }

  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      if (!draggedTag || !boardRef.current) return

      const boardRect = boardRef.current.getBoundingClientRect()
      const newX = e.clientX - boardRect.left - dragOffset.x
      const newY = e.clientY - boardRect.top - dragOffset.y

      setTags((prev) =>
        prev.map((tag) => (tag.id === draggedTag.id ? { ...tag, x: Math.max(0, newX), y: Math.max(0, newY) } : tag)),
      )
    },
    [draggedTag, dragOffset],
  )

  const handleMouseUp = useCallback(() => {
    setDraggedTag(null)
  }, [])

  // マウスイベントリスナーの設定
  React.useEffect(() => {
    if (draggedTag) {
      document.addEventListener("mousemove", handleMouseMove)
      document.addEventListener("mouseup", handleMouseUp)
      return () => {
        document.removeEventListener("mousemove", handleMouseMove)
        document.removeEventListener("mouseup", handleMouseUp)
      }
    }
  }, [draggedTag, handleMouseMove, handleMouseUp])

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <Card className="w-full max-w-6xl mx-auto">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-2xl font-bold">行き先表示板システム</CardTitle>
            <Button onClick={addNewTag} className="flex items-center gap-2">
              <Plus className="w-4 h-4" />
              タグを追加
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div
            ref={boardRef}
            className="relative w-full h-[600px] bg-white border-2 border-dashed border-gray-300 rounded-lg overflow-hidden"
            style={{ cursor: draggedTag ? "grabbing" : "default" }}
          >
            {tags.map((tag) => (
              <div
                key={tag.id}
                className={`absolute select-none transition-shadow hover:shadow-lg ${
                  draggedTag?.id === tag.id ? "z-50" : "z-10"
                }`}
                style={{
                  left: tag.x,
                  top: tag.y,
                  cursor: editingId ? "default" : "grab",
                }}
                onMouseDown={(e) => handleMouseDown(e, tag)}
              >
                {editingId === tag.id ? (
                  <div className="flex items-center gap-2 p-2 bg-white border-2 border-blue-500 rounded-lg shadow-lg">
                    <Input
                      value={editText}
                      onChange={(e) => setEditText(e.target.value)}
                      onKeyDown={handleKeyPress}
                      onBlur={handleEditSubmit}
                      className="w-32 h-8 text-sm"
                      autoFocus
                    />
                  </div>
                ) : (
                  <div className="flex items-center gap-1 group">
                    <Badge
                      className={`${tag.color} text-white px-3 py-2 text-sm font-medium cursor-pointer hover:opacity-90 transition-opacity`}
                      onClick={() => handleTagClick(tag)}
                    >
                      <GripVertical className="w-3 h-3 mr-1 opacity-60" />
                      {tag.text}
                    </Badge>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="w-6 h-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-100 hover:text-red-600"
                      onClick={() => deleteTag(tag.id)}
                    >
                      <X className="w-3 h-3" />
                    </Button>
                  </div>
                )}
              </div>
            ))}

            {tags.length === 0 && (
              <div className="absolute inset-0 flex items-center justify-center text-gray-500">
                <div className="text-center">
                  <p className="text-lg mb-2">タグがありません</p>
                  <p className="text-sm">「タグを追加」ボタンをクリックして新しいタグを作成してください</p>
                </div>
              </div>
            )}
          </div>

          <div className="mt-4 p-4 bg-gray-100 rounded-lg">
            <h3 className="font-semibold mb-2">使い方:</h3>
            <ul className="text-sm text-gray-600 space-y-1">
              <li>• タグをクリックして文字を編集できます</li>
              <li>• タグをドラッグして移動できます</li>
              <li>• ×ボタンでタグを削除できます</li>
              <li>• 「タグを追加」ボタンで新しいタグを作成できます</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
