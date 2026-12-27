// Hands the read-only preview token to pages opened from the Studio's Preview tab.
// The Studio writes a random secret to a private draft document, which only a logged-in
// editor can do, and the page sends it here to be checked. SANITY_PREVIEW_TOKEN must
// never be given a GATSBY_ prefix: that would publish it in the site's JavaScript.
const MAX_AGE_HOURS = 12;

const reply = (status, body) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });

export default async (request) => {
  if (request.method !== "POST") return reply(405, { error: "Use POST" });

  const token = process.env.SANITY_PREVIEW_TOKEN;
  const projectId = process.env.GATSBY_SANITY_PROJECT_ID;
  const dataset = process.env.GATSBY_SANITY_DATASET;
  if (!token || !projectId || !dataset) {
    return reply(500, { error: "Preview is not set up" });
  }

  const { secret } = await request.json().catch(() => ({}));
  if (typeof secret !== "string" || !/^[0-9a-f]{64}$/.test(secret)) {
    return reply(401, { error: "Invalid preview secret" });
  }

  const url = new URL(
    `https://${projectId}.api.sanity.io/v2023-07-01/data/query/${dataset}`
  );
  url.searchParams.set(
    "query",
    `count(*[_type == "previewSecret" && _id in path("drafts.**") && secret == $secret && dateTime(_createdAt) > dateTime(now()) - ${
      MAX_AGE_HOURS * 60 * 60
    }]) > 0`
  );
  url.searchParams.set("$secret", JSON.stringify(secret));
  url.searchParams.set("perspective", "raw");

  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) return reply(502, { error: "Could not check the secret" });

  const { result } = await response.json();
  if (result !== true) return reply(401, { error: "Invalid preview secret" });

  return reply(200, { token });
};
