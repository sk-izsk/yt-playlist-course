import { useCallback, useEffect, useRef } from "react"
import { clearPos, readPos, resumeAt, savePos } from "../lib/resume"
import { loadApi, type YTPlayer } from "../lib/youtube-api"

interface Options {
  /** Nothing is loaded without a video. */
  videoId?: string
  /** Lesson UUID: resume position is saved per lesson. */
  resumeKey?: string
  startSec?: number | null
  endSec?: number | null
  speed: number
  /** Start right away: the previous lesson ended with auto-next on. */
  autoplay?: boolean
  onEnded?: () => void
}

export interface PlayerClock {
  /** Seconds from the start of this lesson (a chapter lesson starts inside its video). */
  time: number
  total: number
  playing: boolean
}

const useLatest = <T>(value: T) => {
  const r = useRef(value)
  useEffect(() => {
    r.current = value
  }, [value])
  return r
}

const applySpeed = (player: YTPlayer, rate: number) => {
  if (player.getPlaybackRate() !== rate && player.getAvailablePlaybackRates().includes(rate)) {
    player.setPlaybackRate(rate)
  }
}

/** Mounts a YouTube player into `ref`: resumes where you stopped, keeps your speed, exposes controls. */
export const useYouTubePlayer = ({ videoId, resumeKey, startSec, endSec, speed, autoplay, onEnded }: Options) => {
  const ref = useRef<HTMLDivElement>(null)
  const player = useRef<YTPlayer | null>(null)
  const ready = useRef(false)
  const endedRef = useLatest(onEnded)
  const speedRef = useLatest(speed)
  const autoplayRef = useLatest(autoplay)

  useEffect(() => {
    if (!videoId || !resumeKey) {
      return
    }
    let cancelled = false
    let timer: ReturnType<typeof setInterval> | undefined
    loadApi().then((YT) => {
      if (cancelled || !ref.current) {
        return
      }
      const mount = document.createElement("div") // YT replaces the node it's given
      ref.current.replaceChildren(mount)
      const start = resumeAt(readPos(resumeKey), startSec, endSec) ?? startSec ?? undefined
      const p = new YT.Player(mount, {
        videoId,
        width: "100%",
        height: "100%",
        playerVars: { start, end: endSec ?? undefined, rel: 0, autoplay: autoplayRef.current ? 1 : 0 },
        events: {
          onReady: () => {
            if (cancelled) {
              return
            }
            ready.current = true
            applySpeed(p, speedRef.current)
          },
          onStateChange: (e: { data: number }) => {
            if (cancelled) {
              return
            }
            if (e.data === YT.PlayerState.PLAYING) {
              applySpeed(p, speedRef.current)
            } else if (e.data === YT.PlayerState.ENDED) {
              clearPos(resumeKey)
              endedRef.current?.()
            }
          },
          onPlaybackRateChange: () => {
            // YouTube reports automatic rate resets and menu changes through the same event.
            if (!cancelled && ready.current && p.getPlayerState() === YT.PlayerState.PLAYING) {
              applySpeed(p, speedRef.current)
            }
          },
        },
      })
      player.current = p
      // ponytail: polls every 5s; at worst you resume 5s early.
      timer = setInterval(() => {
        if (ready.current && p.getPlayerState() === YT.PlayerState.PLAYING) {
          savePos(resumeKey, p.getCurrentTime())
        }
      }, 5000)
    })
    return () => {
      cancelled = true
      clearInterval(timer)
      ready.current = false
      player.current?.destroy()
      player.current = null
    }
  }, [videoId, resumeKey, startSec, endSec, endedRef, speedRef, autoplayRef])

  useEffect(() => {
    if (ready.current && player.current) {
      applySpeed(player.current, speed)
    }
  }, [speed])

  const seek = useCallback((sec: number) => {
    player.current?.seekTo(sec, true)
    player.current?.playVideo()
    ref.current?.scrollIntoView({ behavior: "smooth", block: "center" })
  }, [])

  const currentTime = useCallback(() => Math.floor(player.current?.getCurrentTime() ?? 0), [])

  const togglePlay = useCallback(() => {
    const p = player.current
    if (!ready.current || !p) {
      return
    }
    if (p.getPlayerState() === 1) {
      p.pauseVideo()
    } else {
      p.playVideo()
    }
  }, [])

  /** Moves within the lesson without starting it or scrolling the page (seek bar, ±10 s). */
  const jump = useCallback(
    (time: number) => {
      const p = player.current
      if (ready.current && p) {
        p.seekTo((startSec ?? 0) + Math.max(0, time), true)
      }
    },
    [startSec],
  )

  const clock = useCallback((): PlayerClock | null => {
    const p = player.current
    if (!ready.current || !p) {
      return null
    }
    const start = startSec ?? 0
    return {
      time: Math.max(0, p.getCurrentTime() - start),
      total: (endSec ?? p.getDuration()) - start,
      playing: p.getPlayerState() === 1,
    }
  }, [startSec, endSec])

  const skip = useCallback(
    (delta: number) => {
      const now = clock()
      if (now) {
        jump(now.time + delta)
      }
    },
    [clock, jump],
  )

  return { ref, seek, currentTime, togglePlay, skip, jump, clock }
}

export type PlayerControls = Pick<ReturnType<typeof useYouTubePlayer>, "seek" | "currentTime">
