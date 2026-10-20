import { useEffect, useState } from "react";

function readRoute() {
  const hash = window.location.hash;

  if (hash === "#/people") {
    return { page: "people", profileId: null };
  }

  const match = hash.match(/^#\/profile\/([^/]+)$/);

  if (match) {
    try {
      const profileId = decodeURIComponent(match[1]);

      if (profileId && !profileId.includes("/")) {
        return { page: "people", profileId };
      }
    } catch {
      // Invalid URL: fall back to your own board.
    }
  }

  return { page: "board", profileId: null };
}

export function goToPage(page) {
  window.location.hash = page === "people" ? "/people" : "/board";
}

export function openProfile(userId) {
  window.location.hash = `/profile/${encodeURIComponent(userId)}`;
}

export default function useRoute() {
  const [route, setRoute] = useState(readRoute);

  useEffect(() => {
    function updateRoute() {
      setRoute(readRoute());
    }

    window.addEventListener("hashchange", updateRoute);

    return () => {
      window.removeEventListener("hashchange", updateRoute);
    };
  }, []);

  return route;
}