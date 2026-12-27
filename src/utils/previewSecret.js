const PARAM = "previewSecret";

let secret = null;

// The Studio puts the secret after the #, so it's never sent to the server. This takes it
// out of the address bar before analytics records the URL. Keep it out of the ?query:
// Gatsby has already read that by now, and changing it stops the page from loading.
export const takePreviewSecret = () => {
  const { hash, pathname, search } = window.location;
  secret = new URLSearchParams(hash.slice(1)).get(PARAM);
  if (!secret) return;

  window.history.replaceState(window.history.state, "", pathname + search);
};

export const fetchPreviewToken = async () => {
  if (!secret) throw new Error("Open previews from the Sanity Studio");

  const response = await fetch("/.netlify/functions/preview-token", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ secret }),
  });
  if (!response.ok) throw new Error(`Preview token: ${response.status}`);

  const { token } = await response.json();
  return token;
};
