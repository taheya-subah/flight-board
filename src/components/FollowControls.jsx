import { useEffect, useState } from "react";
import {
    collection,
    deleteDoc,
    doc,
    onSnapshot,
    query,
    setDoc,
    where,
} from "firebase/firestore";

import { db } from "../lib/firebase.js";

export default function FollowControls({ viewerId, profileId }) {
    const [followers, setFollowers] = useState(null);
    const [followingCount, setFollowingCount] = useState(null);
    const [isFollowing, setIsFollowing] = useState(false);
    const [busy, setBusy] = useState(false);
    const [loadError, setLoadError] = useState("");
    const [actionError, setActionError] = useState("");
    const [notice, setNotice] = useState("");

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
                await setDoc(followRef, {
                    from: viewerId,
                    to: profileId,
                });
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

                <div className="social-stat">
                    <strong>{followers ?? "…"}</strong>
                    <span>Followers</span>
                </div>

                <div className="social-stat">
                    <strong>{followingCount ?? "…"}</strong>
                    <span>Following</span>
                </div>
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
        </div>
    );
}