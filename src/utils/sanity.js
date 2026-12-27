import { createClient } from "@sanity/client";

export const sanityConfig = {
  projectId: process.env.GATSBY_SANITY_PROJECT_ID,
  dataset: process.env.GATSBY_SANITY_DATASET,
};

export const getSanityClient = ({ previewToken } = {}) => {
  const client = createClient({
    projectId: sanityConfig.projectId,
    dataset: sanityConfig.dataset,
    token: previewToken,
    perspective: previewToken ? "previewDrafts" : "published",
    apiVersion: "2023-07-01",
    useCdn: false,
  });

  return client;
};
