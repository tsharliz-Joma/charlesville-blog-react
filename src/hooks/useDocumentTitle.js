import {useEffect} from "react";

const SITE_NAME = "Charles Joma";

// Sets the browser tab title so shared links and tabs read clearly.
const useDocumentTitle = (title) => {
  useEffect(() => {
    document.title = title ? `${title} · ${SITE_NAME}` : `${SITE_NAME} · Game Production Portfolio & Journal`;
  }, [title]);
};

export default useDocumentTitle;
