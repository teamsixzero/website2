import {useEffect, useState} from 'react'

import {useStudioClient} from '../utils/sanity'

const TYPE = 'previewSecret'

const createSecret = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(32)), (byte) =>
    byte.toString(16).padStart(2, '0'),
  ).join('')

// Proves to the website that this preview was opened by a logged-in editor. The secret is
// kept in a draft, which the public can't read, and removed when the preview closes.
// The website's preview-token function also stops accepting it after 12 hours.
export const usePreviewSecret = () => {
  const client = useStudioClient()
  const [state, setState] = useState({secret: null, error: null})

  useEffect(() => {
    let isOpen = true
    const secret = createSecret()
    const _id = `drafts.${TYPE}-${crypto.randomUUID()}`

    const created = client
      .create({_id, _type: TYPE, secret})
      .then(() => isOpen && setState({secret, error: null}))
      .catch((error) => isOpen && setState({secret: null, error}))

    // Clear out any left behind by tabs that were closed without tidying up
    client
      .delete({
        query: `*[_type == $type && dateTime(_createdAt) < dateTime(now()) - 86400]`,
        params: {type: TYPE},
      })
      .catch(() => {})

    return () => {
      isOpen = false
      created.then(() => client.delete(_id)).catch(() => {})
    }
  }, [client])

  return state
}
