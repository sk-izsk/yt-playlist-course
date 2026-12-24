/** False on Vercel, where YouTube blocks us: lessons stay `pending` until the Mac uploads their transcripts. */
export const serverFetchesTranscripts = process.env.ON_VERCEL !== "1"

/**
 * How often to reload while transcripts are missing. Only where the server is fetching them: on the live site
 * nothing would change, and every open tab would keep the database awake.
 */
export const transcriptPoll = (pending: boolean, fetching = serverFetchesTranscripts) =>
  pending && fetching ? 3000 : (false as const)
