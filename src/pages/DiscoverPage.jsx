import { useEffect, useState } from "react";
import {
  collection,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
} from "firebase/firestore";

import { db } from "../lib/firebase.js";
import FlightCard from "../components/FlightCard.jsx";
import ProfileHeader from "../components/ProfileHeader.jsx";
import FollowControls from "../components/FollowControls.jsx";
import useRoute, { goToPage, openProfile } from "../lib/useRoute.js";

function SharedList({ title, items }) {
  if (!items?.length) return null;

  return (
    <section className="board-card">
      <h2>{title}</h2>

      <ul className="tag-list">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </section>
  );
}

function SharedBoard({ userId, viewerId, onBack }) {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [flightOrder, setFlightOrder] = useState("newest");

  useEffect(() => {
    return onSnapshot(
      doc(db, "publicProfiles", userId),
      (snapshot) => {
        setProfile(snapshot.exists() ? snapshot.data() : null);
        setLoading(false);
        setError("");
      },
      (err) => {
        setProfile(null);
        setError(`Couldn't load this profile: ${err.code}`);
        setLoading(false);
      }
    );
  }, [userId]);

  const flights = [...(profile?.flights || [])].sort((a, b) =>
    flightOrder === "newest"
      ? b.date.localeCompare(a.date)
      : a.date.localeCompare(b.date)
  );

  const hasDetails = Boolean(
    profile?.preferences ||
    profile?.visitedPlaces?.length ||
    profile?.visitedAirports?.length
  );

  return (
    <main className="profile-page">
      <button
        className="button secondary back-to-people"
        type="button"
        onClick={onBack}
      >
        ← Back to people
      </button>

      {loading ? (
        <p role="status">Loading profile…</p>
      ) : error ? (
        <p className="storage-warning" role="alert">{error}</p>
      ) : !profile ? (
        <p className="empty-copy">
          This profile is no longer available.
        </p>
      ) : (
        <>
          <ProfileHeader profile={profile}>
            <FollowControls
              key={userId}
              viewerId={viewerId}
              profileId={userId}
            />
          </ProfileHeader>

          <div className="board-layout">
            <div className="board-details" hidden={!hasDetails}>
              {profile.preferences && (
                <section className="board-card">
                  <h2>My favourites</h2>

                  <dl className="favourites-list">
                    <div>
                      <dt>Destination</dt>
                      <dd>
                        {profile.preferences.destination || "Not selected"}
                      </dd>
                    </div>

                    <div>
                      <dt>Airline</dt>
                      <dd>
                        {profile.preferences.airline || "Not selected"}
                      </dd>
                    </div>

                    <div>
                      <dt>Aircraft</dt>
                      <dd>
                        {profile.preferences.aircraft || "Not selected"}
                      </dd>
                    </div>
                  </dl>

                  {profile.preferences.interests?.length > 0 && (
                    <>
                      <h3>Travel interests</h3>
                      <ul className="tag-list">
                        {profile.preferences.interests.map((interest) => (
                          <li key={interest}>{interest}</li>
                        ))}
                      </ul>
                    </>
                  )}
                </section>
              )}

              <SharedList
                title="Places visited"
                items={profile.visitedPlaces}
              />

              <SharedList
                title="Airports visited"
                items={profile.visitedAirports}
              />
            </div>

            <section
              className="flights-section"
              hidden={flights.length === 0}
            >
              <div className="section-heading">
                <div>
                  <p className="eyebrow">THE JOURNEY SO FAR</p>
                  <h2>Past flights</h2>
                </div>

                <span className="flight-count">
                  {flights.length} shared
                </span>
              </div>

              <label className="flight-sort">
                <span>Sort flights</span>
                <select
                  value={flightOrder}
                  onChange={(event) => setFlightOrder(event.target.value)}
                >
                  <option value="newest">Newest to oldest</option>
                  <option value="oldest">Oldest to newest</option>
                </select>
              </label>

              <div className="flight-list">
                {flights.map((flight) => (
                  <FlightCard key={flight.id} flight={flight} />
                ))}
              </div>
            </section>
          </div>

          {!hasDetails && flights.length === 0 && (
            <p className="empty-copy">
              No travel sections shared yet.
            </p>
          )}
        </>
      )}
    </main>
  );
}

export default function DiscoverPage({ currentUserId }) {
  const [people, setPeople] = useState([]);
  const { profileId: selectedId } = useRoute();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const peopleQuery = query(
      collection(db, "publicProfiles"),
      orderBy("displayName"),
      limit(30)
    );

    return onSnapshot(
      peopleQuery,
      (snapshot) => {
        setPeople(
          snapshot.docs.map((item) => ({
            ...item.data(),
            id: item.id,
          }))
        );
        setLoading(false);
        setError("");
      },
      (err) => {
        setError(`Couldn't load people: ${err.code}`);
        setLoading(false);
      }
    );
  }, []);

  if (selectedId) {
    return (
      <SharedBoard
        key={selectedId}
        userId={selectedId}
        viewerId={currentUserId}
        onBack={() => goToPage("people")}
      />
    );
  }

  return (
    <main className="profile-page">
      <p className="eyebrow">THE COMMUNITY</p>
      <h1>People</h1>
      <p className="profile-bio">
        Explore travel boards shared by other members.
      </p>

      {loading && <p role="status">Loading people…</p>}
      {error && (
        <p className="storage-warning" role="alert">{error}</p>
      )}

      {!loading && !error && people.length === 0 && (
        <div className="board-card">
          <h2>No shared profiles yet</h2>
          <p className="empty-copy">
            Open Edit profile on your board and enable
            “Show my profile on the People page”.
          </p>
        </div>
      )}

      <div className="people-grid">
        {people.map((person) => (
          <article className="board-card person-card" key={person.id}>
            <div className="person-avatar" aria-hidden="true">
              {person.avatar}
            </div>

            <h2>
              {person.displayName}
              {person.id === currentUserId ? " (you)" : ""}
            </h2>

            <p className="profile-handle">@{person.username}</p>

            {person.bio && (
              <p className="person-bio">{person.bio}</p>
            )}

            <button
              className="button secondary"
              type="button"
              onClick={() => openProfile(person.id)}
            >
              View profile
            </button>
          </article>
        ))}
      </div>

      {people.length === 30 && (
        <p className="empty-copy">
          Showing the first 30 profiles. Pagination will come later.
        </p>
      )}
    </main>
  );
}