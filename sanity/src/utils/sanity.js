import {useClient} from 'sanity'

// Defined once, so useClient returns the same client on every render
const CLIENT_OPTIONS = {apiVersion: '2023-04-06'}

// Uses the logged-in editor's own access. Never add a token here: everything in the Studio,
// including any SANITY_STUDIO_ variable, is published for anyone to read.
export const useStudioClient = () => useClient(CLIENT_OPTIONS)
