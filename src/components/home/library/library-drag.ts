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
  if (cards.length) {
    return cards
  }
  // The visible outline and insertion marker sit outside the section's measured border.
  const sections = args.droppableContainers.filter((entry) => isSection(entry.id))
  const paddedRects = new Map(args.droppableRects)
  for (const entry of sections) {
    const rect = paddedRects.get(entry.id)
    if (rect) {
      paddedRects.set(entry.id, {
        ...rect,
        top: rect.top - 14,
        bottom: rect.bottom + 14,
        left: rect.left - 14,
        right: rect.right + 14,
        width: rect.width + 28,
        height: rect.height + 28,
      })
    }
  }
  const nearby = pointerWithin({ ...args, droppableContainers: sections, droppableRects: paddedRects })
  const section = hits.find((hit) => isSection(hit.id)) ?? nearby[0]
  if (!section) {
    return []
  }
  // In a section's padding or grid gaps, choose its nearest card rather than always appending.
  const items = args.droppableContainers.filter((entry) => entry.data.current?.sortable?.containerId === section.id)
  return items.length
    ? closestCenter({
        ...args,
        collisionRect: {
          left: args.pointerCoordinates.x,
          top: args.pointerCoordinates.y,
          right: args.pointerCoordinates.x,
          bottom: args.pointerCoordinates.y,
          width: 0,
          height: 0,
        },
        droppableContainers: items,
      })
    : [section]
}
