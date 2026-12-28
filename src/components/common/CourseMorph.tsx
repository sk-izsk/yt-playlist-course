import { ViewTransition, type ReactNode } from "react"

interface Props {
  part: "badge" | "cover"
  /** Null: this copy stays out of the animation (a card being dragged is on the page twice, and names must be unique). */
  token: string | null
  children: ReactNode
}

/** The same badge or cover on a card and on the course page: opening the course grows one into the other. */
export const CourseMorph = ({ part, token, children }: Props) =>
  token ? (
    <ViewTransition name={`${part}-${token}`} share="course" default="none">
      {children}
    </ViewTransition>
  ) : (
    children
  )
