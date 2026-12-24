"use client"

import { Tape, type TapeProps } from "./Tape"
import { useTapeTurn } from "./useTapeTurn"

interface Props extends TapeProps {
  rest?: readonly [number, number]
  side?: number
  onSide?: (side: number) => void
  sceneClass?: string
  spinning?: boolean | "back"
}

const REST = [-10, -20] as const

/** A cassette you can pick up and turn over. Nothing depends on it: every action also has a button. */
export const TurnableTape = ({ rest = REST, side, onSide, ...tape }: Props) => {
  const turn = useTapeTurn({ rest, side, onSide })
  return <Tape twoSided {...tape} {...turn} />
}
