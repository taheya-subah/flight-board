import { doc, writeBatch } from "firebase/firestore";
import { db } from "./firebase.js";

export function sharedProfile(board) {
  const profile = board.profile;
  const visibility = profile.visibility || {};

  return {
    displayName: profile.displayName,
    username: profile.username,
    avatar: profile.avatar,
    bio: profile.bio || "",
    countryOfOrigin: visibility.countryOfOrigin
      ? profile.countryOfOrigin || ""
      : "",
    preferences: visibility.favourites
      ? profile.preferences
      : null,
    visitedPlaces: visibility.visitedPlaces
      ? profile.visitedPlaces
      : [],
    visitedAirports: visibility.visitedAirports
      ? profile.visitedAirports
      : [],
    flights: visibility.flights ? board.flights : [],
  };
}

export function saveBoard(userId, board) {
  const batch = writeBatch(db);

  batch.set(doc(db, "boards", userId), board);

  const publicRef = doc(db, "publicProfiles", userId);

  if (board.profile.listed === true) {
    batch.set(publicRef, sharedProfile(board));
  } else {
    batch.delete(publicRef);
  }

  return batch.commit();
}