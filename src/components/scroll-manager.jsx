import {useEffect} from "react";
import {useLocation} from "react-router-dom";

/*
  React Router does not reset scroll between pages or follow #hash links
  across routes. This scrolls to the top on navigation, or to the target
  section when the URL has a hash (e.g. "/#work" from another page). Content
  loads asynchronously, so it retries briefly until the target exists.
*/
const ScrollManager = () => {
  const {pathname, hash} = useLocation();

  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0);
      return undefined;
    }

    const id = decodeURIComponent(hash.slice(1));
    let attempts = 0;
    let timer = null;

    const tryScroll = () => {
      const target = document.getElementById(id);
      if (target) {
        target.scrollIntoView({behavior: "smooth", block: "start"});
        return;
      }
      attempts += 1;
      if (attempts < 20) timer = setTimeout(tryScroll, 100);
    };

    tryScroll();
    return () => clearTimeout(timer);
  }, [pathname, hash]);

  return null;
};

export default ScrollManager;
