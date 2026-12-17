type Transcript = { lang: string; segments: Array<[number, string]> }

/** Empty chapter slices are terminal "none", regardless of which worker uploaded them. */
export const normalizeTranscript = (status: "ok" | "none" | "error", transcript?: Transcript) => {
  if (status !== "ok") {
    return { status, transcript: undefined }
  }
  const segments = transcript?.segments.filter(([, text]) => text.trim()) ?? []
  return segments.length && transcript
    ? { status: "ok" as const, transcript: { ...transcript, segments } }
    : { status: "none" as const, transcript: undefined }
}
