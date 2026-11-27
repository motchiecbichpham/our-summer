import 'dotenv/config'
import { createApp } from './app.js'
import { sweepInterruptedDrafts } from './hubAgent/drafts.js'

const port = process.env.PORT || 3001

// A Device Hub design that was running when the server stopped is lost: mark it failed so Retry can resume it.
sweepInterruptedDrafts()
  .then((count) => {
    if (count) console.log(`Marked ${count} interrupted Device Hub design${count === 1 ? '' : 's'} as failed`)
  })
  .catch((err: unknown) => console.error('Could not sweep interrupted Device Hub designs', err))

createApp().listen(port, () => console.log(`Server listening on :${port}`))
