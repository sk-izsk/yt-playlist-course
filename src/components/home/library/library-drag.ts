import { closestCenter, pointerWithin, type CollisionDetection, type KeyboardCoordinateGetter } from "@dnd-kit/core"
import { sortableKeyboardCoordinates } from "@dnd-kit/sortable"

const isSection = (id: string | number) => id === "pinned" || id === "rest"

// Populated section rectangles surround cards and must not intercept keyboard destinations.
export const libraryKeyboardCoordinates: KeyboardCoordinateGetter = (event, args) => {
  const droppableRects = new Map(args.context.droppableRects)
  for (const entry of args.context.droppableContainers.getEnabled()) {
    if (isSection(entry.id) && !entry.data.current?.empty) {
      droppableRects.delete(entry.id)
    }
  }
  return sortableKeyboardCoordinates(event, { ...args, context: { ...args.context, droppableRects } })
}

export const libraryCollision: CollisionDetection = (args) => {
  if (!args.pointerCoordinates) {
    return closestCenter({
      ...args,
      droppableContainers: args.droppableContainers.filter(
        (entry) => !isSection(entry.id) || entry.data.current?.empty,
      ),
    })
  }
  const hits = pointerWithin(args)
  const cards = hits.filter((hit) => !isSection(hit.id))
  return cards.length ? cards : hits
}
