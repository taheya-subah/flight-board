import { useEffect, useState } from "react";
import {
    collection,
    doc,
    onSnapshot,
    orderBy,
    query,
    updateDoc,
    writeBatch,
} from "firebase/firestore";

import { db } from "../lib/firebase.js";

function NotificationRow({ item, userId, onClose, onError }) {
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [profileError, setProfileError] = useState("");

    useEffect(() => {
        return onSnapshot(
            doc(db, "publicProfiles", item.from),
            (snapshot) => {
                setProfile(snapshot.exists() ? snapshot.data() : null);
                setProfileError("");
                setLoading(false);
            },
            () => {
                setProfileError("Couldn't load this profile.");
                setLoading(false);
            }
        );
    }, [item.from]);

    async function markRead() {
        if (item.read) return;

        try {
            await updateDoc(
                doc(db, "notifications", userId, "items", item.id),
                { read: true }
            );
        } catch {
            onError("Couldn't mark the notification as read. Try again.");
        }
    }

    const date = item.createdAt?.toDate();
    const name = loading
        ? "Loading account…"
        : profile?.displayName || "A traveller";

    return (
        <li className={`notification-row ${item.read ? "" : "is-unread"}`}>
            <span className="notification-avatar" aria-hidden="true">
                {profile?.avatar || "✈️"}
            </span>

            <div className="notification-copy">
                <p>
                    {profile ? (
                        <a
                            href={`#/profile/${encodeURIComponent(item.from)}`}
                            onClick={() => {
                                void markRead();
                                onClose();
                            }}
                        >
                            <strong>{name}</strong>
                        </a>
                    ) : (
                        <strong>{name}</strong>
                    )}
                    {" followed you."}
                </p>

                {date ? (
                    <time dateTime={date.toISOString()}>
                        {date.toLocaleString(undefined, {
                            dateStyle: "medium",
                            timeStyle: "short",
                        })}
                    </time>
                ) : (
                    <small>Just now</small>
                )}

                {!loading && !profile && (
                    <small>
                        {profileError || "This profile isn't currently shared."}
                    </small>
                )}
            </div>

            {!item.read && (
                <button
                    className="button secondary"
                    type="button"
                    onClick={markRead}
                >
                    Mark read
                </button>
            )}
        </li>
    );
}

export default function Notifications({ userId }) {
    const [open, setOpen] = useState(false);
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState("");
    const [actionError, setActionError] = useState("");
    const [busy, setBusy] = useState(false);

    useEffect(() => {
        const notificationsQuery = query(
            collection(db, "notifications", userId, "items"),
            orderBy("createdAt", "desc")
        );

        return onSnapshot(
            notificationsQuery,
            (snapshot) => {
                setItems(
                    snapshot.docs.map((item) => ({
                        ...item.data(),
                        id: item.id,
                    }))
                );
                setLoadError("");
                setLoading(false);
            },
            () => {
                setLoadError("Couldn't load notifications. Try refreshing.");
                setLoading(false);
            }
        );
    }, [userId]);

    const unreadCount = items.filter((item) => !item.read).length;

    async function markAllRead() {
        if (busy) return;

        setBusy(true);
        setActionError("");

        try {
            const unread = items.filter((item) => !item.read);

            for (let start = 0; start < unread.length; start += 400) {
                const batch = writeBatch(db);

                unread.slice(start, start + 400).forEach((item) => {
                    batch.update(
                        doc(db, "notifications", userId, "items", item.id),
                        { read: true }
                    );
                });

                await batch.commit();
            }
        } catch {
            setActionError("Couldn't mark all notifications as read. Try again.");
        } finally {
            setBusy(false);
        }
    }

    return (
        <div className="notifications">
            <button
                className="button secondary"
                type="button"
                aria-expanded={open}
                aria-controls="notifications-panel"
                onClick={() => setOpen((value) => !value)}
            >
                <span aria-hidden="true">🔔</span>
                {" Notifications"}
                {!loading && !loadError && unreadCount > 0 && (
                    <span className="notification-badge">
                        {unreadCount}
                        <span className="notification-sr-only"> unread</span>
                    </span>
                )}
                {loadError && " !"}
            </button>

            {open && (
                <section
                    id="notifications-panel"
                    className="notifications-panel"
                    aria-label="Notifications"
                >
                    <div className="notifications-heading">
                        <h2>Notifications</h2>
                        <button
                            className="button secondary"
                            type="button"
                            onClick={() => setOpen(false)}
                        >
                            Close
                        </button>
                    </div>

                    {loading ? (
                        <p role="status">Loading notifications…</p>
                    ) : loadError ? (
                        <p className="form-error" role="alert">{loadError}</p>
                    ) : items.length === 0 ? (
                        <p>No notifications yet. New followers will appear here.</p>
                    ) : (
                        <>
                            <button
                                className="button secondary"
                                type="button"
                                disabled={busy || unreadCount === 0}
                                onClick={markAllRead}
                            >
                                {busy ? "Saving…" : "Mark all as read"}
                            </button>

                            <ul className="notification-list">
                                {items.map((item) => (
                                    <NotificationRow
                                        key={item.id}
                                        item={item}
                                        userId={userId}
                                        onClose={() => setOpen(false)}
                                        onError={setActionError}
                                    />
                                ))}
                            </ul>
                        </>
                    )}

                    {actionError && (
                        <p className="form-error" role="alert">{actionError}</p>
                    )}
                </section>
            )}
        </div>
    );
}