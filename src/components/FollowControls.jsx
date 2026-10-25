import { useEffect, useState } from "react";
import {
    collection,
    deleteDoc,
    doc,
    onSnapshot,
    query,
    serverTimestamp,
    writeBatch,
    where,
} from "firebase/firestore";

import { db } from "../lib/firebase.js";
import FollowList from "./FollowList.jsx";

export default function FollowControls({ viewerId, profileId }) {
    const [followers, setFollowers] = useState(null);
    const [followingCount, setFollowingCount] = useState(null);
    const [isFollowing, setIsFollowing] = useState(false);
    const [busy, setBusy] = useState(false);
    const [loadError, setLoadError] = useState("");
    const [actionError, setActionError] = useState("");
    const [notice, setNotice] = useState("");
    const [followerIds, setFollowerIds] = useState([]);
    const [followingIds, setFollowingIds] = useState([]);
    const [listType, setListType] = useState(null);

    const isOwnProfile = viewerId === profileId;

    useEffect(() => {
        setFollowers(null);
        setFollowingCount(null);
        setIsFollowing(false);
        setLoadError("");

        const incomingQuery = query(
            collection(db, "follows"),
            where("to", "==", profileId)
        );

        const outgoingQuery = query(
            collection(db, "follows"),
            where("from", "==", profileId)
        );

        const stopIncoming = onSnapshot(
            incomingQuery,
            (snapshot) => {
                setFollowers(snapshot.size);
                setFollowerIds(snapshot.docs.map((item) => item.data().from));
                setIsFollowing(
                    snapshot.docs.some((item) => item.data().from === viewerId)
                );
            },
            (error) => {
                setLoadError(`Couldn't load followers: ${error.code}`);
            }
        );

        const stopOutgoing = onSnapshot(
            outgoingQuery,
            (snapshot) => {
                setFollowingCount(snapshot.size);
                setFollowingIds(snapshot.docs.map((item) => item.data().to));
            },
            (error) => {
                setLoadError(`Couldn't load following: ${error.code}`);
            }
        );

        return () => {
            stopIncoming();
            stopOutgoing();
        };
    }, [viewerId, profileId]);

    async function toggleFollow() {
        if (busy || isOwnProfile || followers === null || loadError) return;

        setBusy(true);
        setActionError("");
        setNotice("");

        const followRef = doc(
            db,
            "follows",
            `${viewerId}_${profileId}`
        );

        try {
            if (isFollowing) {
                await deleteDoc(followRef);
                setNotice("Unfollowed.");
            } else {
                const batch = writeBatch(db);

                batch.set(followRef, {
                    from: viewerId,
                    to: profileId,
                });

                const notificationRef = doc(
                    db,
                    "notifications",
                    profileId,
                    "items",
                    viewerId
                );

                batch.set(notificationRef, {
                    type: "follow",
                    from: viewerId,
                    createdAt: serverTimestamp(),
                    read: false,
                });

                await batch.commit();
                setNotice("You're now following this person.");
            }
        } catch (error) {
            setActionError(`Couldn't update following: ${error.message}`);
        } finally {
            setBusy(false);
        }
    }

    return (
        <div className="follow-section">
            <div className="profile-social" aria-label="Social counts">
                <div className="social-stat">
                    <strong>0</strong>
                    <span>Friends</span>
                </div>

                <button
                    className="social-stat social-stat-button"
                    type="button"
                    disabled={followers === null || Boolean(loadError)}
                    aria-expanded={listType === "followers"}
                    onClick={() =>
                        setListType((current) =>
                            current === "followers" ? null : "followers"
                        )
                    }
                >
                    <strong>{followers ?? "…"}</strong>
                    <span>Followers</span>
                </button>

                <button
                    className="social-stat social-stat-button"
                    type="button"
                    disabled={followingCount === null || Boolean(loadError)}
                    aria-expanded={listType === "following"}
                    onClick={() =>
                        setListType((current) =>
                            current === "following" ? null : "following"
                        )
                    }
                >
                    <strong>{followingCount ?? "…"}</strong>
                    <span>Following</span>
                </button>
                </div>

                {!isOwnProfile && (
                    <button
                        className={`button ${isFollowing ? "secondary" : "primary"}`}
                        type="button"
                        disabled={busy || followers === null || Boolean(loadError)}
                        onClick={toggleFollow}
                    >
                        {busy
                            ? "Saving…"
                            : isFollowing
                                ? "Following · Unfollow"
                                : "Follow"}
                    </button>
                )}

                {(loadError || actionError) && (
                    <p className="form-error" role="alert">
                        {loadError || actionError}
                    </p>
                )}

                {notice && <p className="follow-notice" role="status">{notice}</p>}
                {listType && (
                    <FollowList
                        key={`${profileId}-${listType}`}
                        title={listType === "followers" ? "Followers" : "Following"}
                        userIds={listType === "followers" ? followerIds : followingIds}
                        viewerId={viewerId}
                        onClose={() => setListType(null)}
                    />
                )}
            </div>
            );
}