import React, { lazy, useContext, useEffect, useState, Suspense } from "react";

import { PreviewContext } from "../context/PreviewContext";
import { fetchPreviewToken } from "../utils/previewSecret";
const SanityPreview = lazy(() => import("./SanityPreview"));

const SanityPreviewConnector = ({ children }) => {
  const { activePreview } = useContext(PreviewContext);
  const [token, setToken] = useState(null);

  useEffect(() => {
    if (!activePreview) return;

    fetchPreviewToken()
      .then(setToken)
      .catch((error) => console.error("Preview unavailable:", error));
  }, [activePreview]);

  return (
    <>
      {activePreview && token ? (
        <Suspense fallback={children}>
          <SanityPreview token={token}>{children}</SanityPreview>
        </Suspense>
      ) : (
        children
      )}
    </>
  );
};

export default SanityPreviewConnector;
