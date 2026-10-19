import { useEffect, useRef, useState } from "react";
import { doc, getDocFromServer, setDoc } from "firebase/firestore";
import { db } from "./firebase.js";

function createEmptyBoard() {
  return {
    profile: {
      username: "New traveller",
      avatar: "✈️",
      bio: "",
      countryOfOrigin: "",
      visitedPlaces: [],
      visitedAirports: [],
      preferences: {
        destination: "",
        airline: "",
        aircraft: "",
        interests: [],
      },
      visibility: {
        countryOfOrigin: false,
        favourites: false,
        visitedPlaces: false,
        visitedAirports: false,
        flights: false,
      },
    },
    flights: [],
  };
}

export default function useCloudBoard(userId) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [saveError, setSaveError] = useState("");
  const [pendingSaves, setPendingSaves] = useState(0);
  const [hasSaved, setHasSaved] = useState(false);

  const saveQueue = useRef(Promise.resolve());

  useEffect(() => {
    let cancelled = false;

    async function loadBoard() {
      try {
        const snapshot = await getDocFromServer(
          doc(db, "boards", userId)
        );

        if (cancelled) return;

        if (snapshot.exists()) {
          const saved = snapshot.data();

          if (
            !saved.profile ||
            !saved.profile.preferences ||
            !Array.isArray(saved.profile.visitedPlaces) ||
            !Array.isArray(saved.profile.visitedAirports) ||
            !Array.isArray(saved.profile.preferences.interests) ||
            !Array.isArray(saved.flights)
          ) {
            throw new Error("The saved board has an unexpected format.");
          }

          setData(saved);
          setHasSaved(true);
        } else {
          setData(createEmptyBoard());
        }
      } catch (error) {
        if (!cancelled) {
          setLoadError(
            `Couldn't load your board: ${error.code || error.message}`
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadBoard();

    return () => {
      cancelled = true;
    };
  }, [userId]);

  function saveData(nextData) {
    // Update the screen immediately.
    setData(nextData);
    setSaveError("");
    setPendingSaves((count) => count + 1);

    // Save changes in the order they were made.
    saveQueue.current = saveQueue.current
      .then(() => setDoc(doc(db, "boards", userId), nextData))
      .then(() => {
        setHasSaved(true);
        setSaveError("");
      })
      .catch((error) => {
        setSaveError(
          `Your latest changes weren't saved: ${
            error.code || error.message
          }. Keep this page open and retry.`
        );
      })
      .finally(() => {
        setPendingSaves((count) => count - 1);
      });
  }

  return {
    data,
    saveData,
    loading,
    loadError,
    saveError,
    saving: pendingSaves > 0,
    hasSaved,
  };
}