import { saveBoard } from "./saveBoard.js";
import { useEffect, useRef, useState } from "react";
import {
  doc,
  getDocFromServer,
  setDoc,
  runTransaction,
} from "firebase/firestore";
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

  async function completeSetup(details) {
    const username = details.username.trim().toLowerCase();
    const displayName = details.displayName.trim();

    if (!/^[a-z0-9]{3,20}$/.test(username)) {
      throw new Error("Choose a valid username.");
    }

    if (!displayName || displayName.length > 50) {
      throw new Error("Enter a display name between 1 and 50 characters.");
    }

    const boardRef = doc(db, "boards", userId);
    const usernameRef = doc(db, "usernames", username);

    const savedBoard = await runTransaction(db, async (transaction) => {
      // Read the latest board so existing flights are preserved.
      const boardSnapshot = await transaction.get(boardRef);

      const currentBoard = boardSnapshot.exists()
        ? boardSnapshot.data()
        : createEmptyBoard();

      // Another tab may already have completed setup.
      if (currentBoard.onboardingComplete === true) {
        return currentBoard;
      }

      const usernameSnapshot = await transaction.get(usernameRef);

      if (usernameSnapshot.exists()) {
        throw new Error("That username is already taken. Try another.");
      }

      const nextBoard = {
        ...currentBoard,
        onboardingComplete: true,
        profile: {
          ...currentBoard.profile,
          displayName,
          username,
          avatar: details.avatar,
        },
      };

      transaction.set(usernameRef, { uid: userId });
      transaction.set(boardRef, nextBoard);

      return nextBoard;
    });

    setData(savedBoard);
    setHasSaved(true);
    setSaveError("");
  }

  function saveData(nextData) {
    // Update the screen immediately.
    setData(nextData);
    setSaveError("");
    setPendingSaves((count) => count + 1);

    // Save changes in the order they were made.
    saveQueue.current = saveQueue.current
      .then(() => saveBoard(userId, nextData))
      .then(() => {
        setHasSaved(true);
        setSaveError("");
      })
      .catch((error) => {
        setSaveError(
          `Your latest changes weren't saved: ${error.code || error.message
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
    completeSetup,
    loading,
    loadError,
    saveError,
    saving: pendingSaves > 0,
    hasSaved,
  };
}