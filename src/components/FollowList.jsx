import { useEffect, useState } from "react";
import { doc, getDocFromServer } from "firebase/firestore";
import { db } from "../lib/firebase.js";

const PAGE_SIZE = 10;

export default function FollowList({
  title,
  userIds,
  viewerId,
  onClose,
}) {
  const [page, setPage] = useState(0);
  const [people, setPeople] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);

  const pageCount = Math.max(1, Math.ceil(userIds.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount - 1);
  const start = currentPage * PAGE_SIZE;

  useEffect(() => {
    let cancelled = false;

    async function loadPeople() {
      setLoading(true);
      setError("");

      try {
        const ids = userIds.slice(start, start + PAGE_SIZE);

        const results = await Promise.all(
          ids.map(async (id) => {
            const snapshot = await getDocFromServer(
              doc(db, "publicProfiles", id)
            );

            return snapshot.exists()
              ? { ...snapshot.data(), id, available: true }
              : { id, available: false };
          })
        );

        if (!cancelled) {
          setPeople(results);
        }
      } catch (err) {
        if (!cancelled) {
          setError(`Couldn't load these accounts: ${err.code}`);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadPeople();

    return () => {
      cancelled = true;
    };
  }, [userIds, start, retry]);

  return (
    <section className="follow-list-panel" aria-label={title}>
      <div className="follow-list-heading">
        <h2>{title}</h2>

        <button
          className="button secondary"
          type="button"
          onClick={onClose}
        >
          Close
        </button>
      </div>

      {loading ? (
        <p className="empty-copy" role="status">Loading accounts…</p>
      ) : error ? (
        <>
          <p className="form-error" role="alert">{error}</p>
          <button
            className="button secondary"
            type="button"
            onClick={() => setRetry((value) => value + 1)}
          >
            Retry
          </button>
        </>
      ) : userIds.length === 0 ? (
        <p className="empty-copy">No accounts here yet.</p>
      ) : (
        <ul className="follow-account-list">
          {people.map((person) => (
            <li key={person.id}>
              {person.available ? (
                <a
                  className="follow-account"
                  href={
                    person.id === viewerId
                      ? "#/board"
                      : `#/profile/${encodeURIComponent(person.id)}`
                  }
                  onClick={onClose}
                >
                  <span className="follow-account-avatar" aria-hidden="true">
                    {person.avatar}
                  </span>

                  <span className="follow-account-name">
                    <strong>
                      {person.displayName}
                      {person.id === viewerId ? " (you)" : ""}
                    </strong>
                    <span>@{person.username}</span>
                  </span>

                  <span aria-hidden="true">→</span>
                </a>
              ) : person.id === viewerId ? (
                <a
                  className="follow-account"
                  href="#/board"
                  onClick={onClose}
                >
                  <strong>You</strong>
                  <span>Your profile isn't shared</span>
                </a>
              ) : (
                <div className="follow-account unavailable-account">
                  <span>Profile unavailable</span>
                  <small>This account isn't currently sharing a profile.</small>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      {pageCount > 1 && (
        <div className="follow-pagination">
          <button
            className="button secondary"
            type="button"
            disabled={loading || currentPage === 0}
            onClick={() => setPage(currentPage - 1)}
          >
            Previous
          </button>

          <span>Page {currentPage + 1} of {pageCount}</span>

          <button
            className="button secondary"
            type="button"
            disabled={loading || currentPage >= pageCount - 1}
            onClick={() => setPage(currentPage + 1)}
          >
            Next
          </button>
        </div>
      )}
    </section>
  );
}