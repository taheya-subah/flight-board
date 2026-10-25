import DiscoverPage from "./pages/DiscoverPage.jsx";
import { useEffect, useState } from "react";
import {
    GoogleAuthProvider,
    onAuthStateChanged,
    signInWithPopup,
    signOut,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    sendPasswordResetEmail,
    sendEmailVerification,
    reload,
} from "firebase/auth";

import { auth } from "./lib/firebase.js";
import ProfilePage from "./pages/ProfilePage.jsx";
import useRoute, { goToPage } from "./lib/useRoute.js";
import Notifications from "./components/Notifications.jsx";

function friendlyError(error) {
    switch (error.code) {
        case "auth/invalid-email":
            return "Enter a valid email address.";

        case "auth/invalid-credential":
        case "auth/wrong-password":
        case "auth/user-not-found":
            return "Couldn't log in. Check your details or try your original sign-in method.";

        case "auth/email-already-in-use":
            return "Couldn't create this account. Try logging in, Google sign-in, or resetting your password.";

        case "auth/weak-password":
        case "auth/password-does-not-meet-requirements":
            return "Choose a stronger password that meets the password requirements.";

        case "auth/too-many-requests":
            return "Too many attempts. Please wait a little before trying again.";

        case "auth/network-request-failed":
            return "Couldn't connect. Check your internet connection and try again.";

        case "auth/popup-closed-by-user":
            return "Google sign-in was cancelled.";

        case "auth/popup-blocked":
            return "Allow pop-ups for this website, then try again.";

        case "auth/account-exists-with-different-credential":
            return "Use the sign-in method you originally used for this account.";

        case "auth/user-disabled":
            return "This account has been disabled.";

        default:
            return `Something went wrong: ${error.code || "unknown error"}`;
    }
}

export default function App() {
    const { page } = useRoute();
    const [user, setUser] = useState(null);
    const [verified, setVerified] = useState(false);
    const [loading, setLoading] = useState(true);
    const [busy, setBusy] = useState(false);

    const [mode, setMode] = useState("login");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [passwordTouched, setPasswordTouched] = useState(false);
    const [confirmTouched, setConfirmTouched] = useState(false);

    const passwordTooShort =
        mode === "signup" && passwordTouched && password.length < 8;

    const passwordsMismatch =
        mode === "signup" &&
        confirmTouched &&
        confirmPassword !== password;

    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");

    useEffect(() => {
        return onAuthStateChanged(
            auth,
            (currentUser) => {
                setUser(currentUser);
                setVerified(Boolean(currentUser?.emailVerified));
                setLoading(false);
            },
            () => {
                setError("Couldn't check your sign-in status. Please refresh.");
                setLoading(false);
            }
        );
    }, []);

    function changeMode(nextMode) {
        setMode(nextMode);
        setError("");
        setNotice("");
        setPassword("");
        setConfirmPassword("");
        setPasswordTouched(false);
        setConfirmTouched(false);
    }

    async function handleEmailSubmit(event) {
        event.preventDefault();
        setError("");
        setNotice("");

        if (mode === "signup") {
            setPasswordTouched(true);
            setConfirmTouched(true);

            if (password.length < 8) {
                setError("Use at least 8 characters for your password.");
                return;
            }

            if (password !== confirmPassword) {
                setError("Your passwords don't match.");
                return;
            }
        }

        setBusy(true);

        try {
            const cleanEmail = email.trim();

            if (mode === "reset") {
                try {
                    await sendPasswordResetEmail(auth, cleanEmail);
                } catch (resetError) {
                    // Keep the response neutral if the address isn't registered.
                    if (resetError.code !== "auth/user-not-found") {
                        throw resetError;
                    }
                }

                setNotice(
                    "If this address has an eligible account, you'll receive a password reset email. Check your spam folder too."
                );
            } else if (mode === "signup") {
                const result = await createUserWithEmailAndPassword(
                    auth,
                    cleanEmail,
                    password
                );

                try {
                    await sendEmailVerification(result.user);
                    setNotice("Verification email sent. Check your inbox and spam folder.");
                } catch {
                    setError(
                        "Your account was created, but the verification email couldn't be sent. Use Resend verification email below."
                    );
                }

                setPassword("");
                setConfirmPassword("");
            } else {
                await signInWithEmailAndPassword(auth, cleanEmail, password);
                setPassword("");
            }
        } catch (err) {
            setError(friendlyError(err));
        } finally {
            setBusy(false);
        }
    }

    async function handleGoogleSignIn() {
        setBusy(true);
        setError("");
        setNotice("");

        try {
            const provider = new GoogleAuthProvider();
            provider.setCustomParameters({ prompt: "select_account" });
            await signInWithPopup(auth, provider);

            setPassword("");
            setConfirmPassword("");
        } catch (err) {
            setError(friendlyError(err));
        } finally {
            setBusy(false);
        }
    }

    async function handleSignOut() {
        setBusy(true);
        setError("");
        setNotice("");

        try {
            await signOut(auth);
            goToPage("board");
            setMode("login");
            setPassword("");
            setConfirmPassword("");
        } catch (err) {
            setError(friendlyError(err));
        } finally {
            setBusy(false);
        }
    }

    async function resendVerification() {
        const currentUser = auth.currentUser;
        if (!currentUser) return;

        setBusy(true);
        setError("");
        setNotice("");

        try {
            await sendEmailVerification(currentUser);
            setNotice("Verification email sent. Check your inbox and spam folder.");
        } catch (err) {
            setError(friendlyError(err));
        } finally {
            setBusy(false);
        }
    }

    async function checkVerification() {
        const currentUser = auth.currentUser;
        if (!currentUser) return;

        setBusy(true);
        setError("");
        setNotice("");

        try {
            await reload(currentUser);

            if (currentUser.emailVerified) {
                // Refresh the token so database rules see the verified status.
                await currentUser.getIdToken(true);
                setVerified(true);
            } else {
                setNotice(
                    "Your email isn't verified yet. Open the link in your email, then try again."
                );
            }
        } catch (err) {
            setError(friendlyError(err));
        } finally {
            setBusy(false);
        }
    }

    const messages = (
        <>
            {error && (
                <p className="form-error" role="alert">
                    {error}
                </p>
            )}

            {notice && (
                <p className="auth-notice" role="status">
                    {notice}
                </p>
            )}
        </>
    );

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
                    <span className="auth-icon" aria-hidden="true">✈️</span>
                    <p className="eyebrow">FLIGHT BOARD</p>

                    <h1>
                        {mode === "signup"
                            ? "Start your journey."
                            : mode === "reset"
                                ? "Reset your password."
                                : "Welcome back."}
                    </h1>

                    {mode !== "reset" && (
                        <div className="auth-tabs" aria-label="Account options">
                            <button
                                type="button"
                                className={mode === "login" ? "is-active" : ""}
                                aria-pressed={mode === "login"}
                                disabled={busy}
                                onClick={() => changeMode("login")}
                            >
                                Log in
                            </button>

                            <button
                                type="button"
                                className={mode === "signup" ? "is-active" : ""}
                                aria-pressed={mode === "signup"}
                                disabled={busy}
                                onClick={() => changeMode("signup")}
                            >
                                Sign up
                            </button>
                        </div>
                    )}

                    <form className="auth-form" onSubmit={handleEmailSubmit}>
                        <fieldset className="auth-fields" disabled={busy}>
                            <label className="field">
                                <span>Email address</span>
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(event) => setEmail(event.target.value)}
                                    autoComplete="email"
                                    required
                                />
                            </label>

                            {mode !== "reset" && (
                                <label className="field">
                                    <span>Password</span>

                                    <input
                                        type="password"
                                        value={password}
                                        onChange={(event) => {
                                            setPassword(event.target.value);
                                            setError("");
                                        }}
                                        onBlur={() => setPasswordTouched(true)}
                                        autoComplete={
                                            mode === "signup" ? "new-password" : "current-password"
                                        }
                                        aria-invalid={passwordTooShort}
                                        aria-describedby={
                                            mode === "signup" ? "password-help" : undefined
                                        }
                                        required
                                    />

                                    {mode === "signup" && (
                                        <small
                                            id="password-help"
                                            className={passwordTooShort ? "field-error" : ""}
                                            aria-live="polite"
                                        >
                                            {passwordTooShort
                                                ? "Your password must contain at least 8 characters."
                                                : "Use at least 8 characters."}
                                        </small>
                                    )}
                                </label>
                            )}

                            {mode === "signup" && (
                                <label className="field">
                                    <span>Confirm password</span>

                                    <input
                                        type="password"
                                        value={confirmPassword}
                                        onChange={(event) => {
                                            setConfirmPassword(event.target.value);
                                            setError("");
                                        }}
                                        onBlur={() => setConfirmTouched(true)}
                                        autoComplete="new-password"
                                        aria-invalid={passwordsMismatch}
                                        aria-describedby="confirm-password-help"
                                        required
                                    />

                                    <small
                                        id="confirm-password-help"
                                        className={passwordsMismatch ? "field-error" : ""}
                                        aria-live="polite"
                                    >
                                        {passwordsMismatch ? "Your passwords don't match." : ""}
                                    </small>
                                </label>
                            )}

                            <button className="button primary auth-button" type="submit">
                                {busy
                                    ? "Please wait…"
                                    : mode === "signup"
                                        ? "Create account"
                                        : mode === "reset"
                                            ? "Send reset email"
                                            : "Log in"}
                            </button>
                        </fieldset>
                    </form>

                    {messages}

                    {mode === "login" && (
                        <button
                            className="auth-text-button"
                            type="button"
                            disabled={busy}
                            onClick={() => changeMode("reset")}
                        >
                            Forgot password?
                        </button>
                    )}

                    {mode === "reset" ? (
                        <button
                            className="auth-text-button"
                            type="button"
                            disabled={busy}
                            onClick={() => changeMode("login")}
                        >
                            Back to log in
                        </button>
                    ) : (
                        <>
                            <div className="auth-divider"><span>or</span></div>

                            <button
                                className="button secondary auth-button"
                                type="button"
                                disabled={busy}
                                onClick={handleGoogleSignIn}
                            >
                                Continue with Google
                            </button>
                        </>
                    )}
                </section>
            </main>
        );
    }

    if (!verified) {
        return (
            <main className="auth-page">
                <section className="auth-card">
                    <span className="auth-icon" aria-hidden="true">✉️</span>
                    <h1>Check your email.</h1>

                    <p className="auth-description">
                        Verify <strong>{user.email}</strong> using the link in your
                        email, then return here.
                    </p>

                    {messages}

                    <button
                        className="button primary"
                        type="button"
                        disabled={busy}
                        onClick={checkVerification}
                    >
                        I've verified my email
                    </button>

                    <button
                        className="button secondary"
                        type="button"
                        disabled={busy}
                        onClick={resendVerification}
                    >
                        Resend verification email
                    </button>

                    <button
                        className="auth-text-button"
                        type="button"
                        disabled={busy}
                        onClick={handleSignOut}
                    >
                        Sign out
                    </button>
                </section>
            </main>
        );
    }

    return (
        <>
            <div className="account-bar">
                <div>
                    <strong>{user.email || "Signed in"}</strong>
                    <p>Your personal board</p>
                </div>

                <button
                    className="button secondary"
                    type="button"
                    disabled={busy}
                    onClick={handleSignOut}
                >
                    {busy ? "Signing out…" : "Sign out"}
                </button>

                {messages}
            </div>

            <nav className="app-navigation" aria-label="Main navigation">
                <button
                    className={`button ${page === "board" ? "primary" : "secondary"}`}
                    type="button"
                    onClick={() => goToPage("board")}
                >
                    My board
                </button>

                <button
                    className={`button ${page === "people" ? "primary" : "secondary"}`}
                    type="button"
                    onClick={() => goToPage("people")}
                >
                    People
                </button>
            </nav>

            <header className="site-header">
                <a className="brand" href="/">
                    <span aria-hidden="true">✈</span>
                    Flight Board
                </a>

                <Notifications key={user.uid} userId={user.uid} />
            </header>

            <div hidden={page !== "board"}>
                <ProfilePage key={user.uid} userId={user.uid} />
            </div>

            {page === "people" && (
                <DiscoverPage key={user.uid} currentUserId={user.uid} />
            )}
        </>
    );
}