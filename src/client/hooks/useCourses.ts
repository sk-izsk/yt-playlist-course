import { useQuery } from "@tanstack/react-query"
import { api } from "../api"
import { transcriptPoll } from "../lib/transcripts"
import { qk } from "../query-keys"

export const useCourses = () =>
  useQuery({
    queryKey: qk.courses,
    queryFn: api.courses,
    // Poll only while some course is still fetching transcripts (drives card progress + the "ready" toast).
    refetchInterval: (q) => transcriptPoll(Boolean(q.state.data?.some((c) => c.transcriptsPending > 0))),
    // Keep polling in a background browser tab so the toast is waiting when you come back.
    refetchIntervalInBackground: true,
  })
