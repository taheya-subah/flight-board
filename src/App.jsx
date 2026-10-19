import { useEffect, useState } from "react";
import {
    GoogleAuthProvider,
    onAuthStateChanged,
    signInWithPopup,
    signOut,
} from "firebase/auth";
import { auth } from "./lib/firebase.js";
import ProfilePage from "./pages/ProfilePage.jsx";

export default function App() {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(
            auth,
            (currentUser) => {
                setUser(currentUser);
                setLoading(false);
            },
            () => {
                setError("Couldn't check your sign-in status. Please refresh.");
                setLoading(false);
            }
        );

        return unsubscribe;
    }, []);

    async function handleSignIn() {
        setError("");
        setBusy(true);

        try {
            const provider = new GoogleAuthProvider();
            provider.setCustomParameters({ prompt: "select_account" });

            await signInWithPopup(auth, provider);
        } catch (err) {
            if (err.code === "auth/popup-closed-by-user") {
                setError("Sign-in was cancelled. You can try again.");
            } else if (err.code === "auth/popup-blocked") {
                setError("Allow pop-ups for this website, then try again.");
            } else {
                setError(`Sign-in failed: ${err.code || "unknown error"}`);
            }
        } finally {
            setBusy(false);
        }
    }

    async function handleSignOut() {
        setError("");
        setBusy(true);

        try {
            await signOut(auth);
        } catch {
            setError("Couldn't sign out. Please try again.");
        } finally {
            setBusy(false);
        }
    }

    if (loading) {
        return (
            <main className="auth-page">
                <p role="status">Loading your account…</p>
            </main>
        );
    }

    if (!user) {
        return (
            <main className="auth-page">
                <section className="auth-card">
                    <span className="auth-icon" aria-hidden="true">
                        ✈️
                    </span>

                    <p className="eyebrow">FLIGHT BOARD</p>
                    <h1>Your journeys. Your connections.</h1>

                    <p className="auth-description">
                        Sign in to start building your travel board.
                    </p>

                    <button
                        className="button primary auth-button"
                        type="button"
                        onClick={handleSignIn}
                        disabled={busy}
                    >
                        {busy ? "Signing in…" : "Continue with Google"}
                    </button>

                    {error && (
                        <p className="form-error" role="alert">
                            {error}
                        </p>
                    )}
                </section>
            </main>
        );
    }

    return (
        <>
            <div className="account-bar">
                <div>
                    <strong>{user.email || "Signed in"}</strong>
                    <p>
                        Your personal board
                    </p>
                </div>

                <button
                    className="button secondary"
                    type="button"
                    onClick={handleSignOut}
                    disabled={busy}
                >
                    {busy ? "Signing out…" : "Sign out"}
                </button>

                {error && (
                    <p className="form-error" role="alert">
                        {error}
                    </p>
                )}
            </div>

            <ProfilePage key={user.uid} userId={user.uid} />
        </>
    );
}