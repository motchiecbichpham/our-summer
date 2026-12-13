import 'dotenv/config'
import { createApp } from './app.js'
import { pool } from './db/pool.js'
import { sweepInterruptedDrafts } from './hubAgent/drafts.js'
import { missingSceneNotice } from './routes/client.js'
import { createShutdown, installProcessHandlers } from './lifecycle.js'

const port = process.env.PORT || 3001

// A Device Hub design that was running when the server stopped is lost: mark it failed so Retry can resume it.
sweepInterruptedDrafts()
  .then((count) => {
    if (count) console.log(`Marked ${count} interrupted Device Hub design${count === 1 ? '' : 's'} as failed`)
  })
  .catch((err: unknown) => console.error('Could not sweep interrupted Device Hub designs', err))

const sceneNotice = missingSceneNotice(process.env.CLIENT_DIST)
if (sceneNotice) console.warn(sceneNotice)

const server = createApp().listen(port, () => console.log(`Server listening on :${port}`))

installProcessHandlers(
  createShutdown({
    server,
    // Fail the designs this process is running now, so their page shows Retry instead of waiting for the next boot.
    beforeClose: async () => {
      await sweepInterruptedDrafts()
    },
    afterClose: () => pool.end(),
  }),
)
