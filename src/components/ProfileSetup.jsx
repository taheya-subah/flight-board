import { useState } from "react";

const AVATARS = ["✈️", "🌍", "🧳", "☁️", "🛫", "🧭"];

export default function ProfileSetup({ profile, onComplete }) {
    const [displayName, setDisplayName] = useState(
        profile.displayName ||
        (profile.username === "New traveller" ? "" : profile.username)
    );

    const [username, setUsername] = useState("");
    const [avatar, setAvatar] = useState(profile.avatar || "✈️");
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const usernameError =
        username.length === 0
            ? ""
            : /[^a-z0-9]/.test(username)
                ? "Use letters and numbers only—no spaces or symbols."
                : username.length < 3
                    ? "Use at least 3 characters."
                    : username.length > 20
                        ? "Use no more than 20 characters."
                        : "";

    async function submit(event) {
        event.preventDefault();
        setError("");

        const cleanName = displayName.trim();
        const cleanUsername = username.trim().toLowerCase();

        if (!cleanName || cleanName.length > 50) {
            setError("Enter a display name between 1 and 50 characters.");
            return;
        }

        if (!/^[a-z0-9]{3,20}$/.test(cleanUsername)) {
            setError(
                "Use 3–20 characters for your username: letters and numbers only."
            );
            return;
        }

        setBusy(true);

        try {
            await onComplete({
                displayName: cleanName,
                username: cleanUsername,
                avatar,
            });
        } catch (err) {
            setError(
                err.code
                    ? `Couldn't save your profile: ${err.code}. Please try again.`
                    : err.message
            );
        } finally {
            setBusy(false);
        }
    }

    return (
        <main className="auth-page">
            <section className="auth-card">
                <p className="eyebrow">YOUR TRAVEL BOARD</p>
                <h1>Introduce yourself.</h1>

                <p className="auth-description">
                    Choose a name, a unique username and an avatar.
                    You can add your bio and country afterwards.
                </p>

                <form onSubmit={submit}>
                    <fieldset className="auth-fields" disabled={busy}>
                        <label className="field">
                            <span>Display name</span>
                            <input
                                value={displayName}
                                onChange={(event) => setDisplayName(event.target.value)}
                                placeholder="e.g. Tay"
                                maxLength={50}
                                required
                            />
                            <small>A nickname is fine. This doesn't have to be unique.</small>
                        </label>

                        <label className="field">
                            <span>Username</span>

                            <input
                                value={username}
                                onChange={(event) => {
                                    setUsername(event.target.value.toLowerCase());
                                    setError("");
                                }}
                                placeholder="e.g. tayflies"
                                autoCapitalize="none"
                                autoCorrect="off"
                                spellCheck={false}
                                autoComplete="username"
                                aria-invalid={Boolean(usernameError)}
                                aria-describedby="username-help"
                                required
                            />

                            <small
                                id="username-help"
                                className={usernameError ? "field-error" : ""}
                                aria-live="polite"
                            >
                                {usernameError || "Choose your unique username."}
                            </small>
                        </label>

                        <fieldset className="chip-picker">
                            <legend>Choose your avatar</legend>

                            <div className="chip-options">
                                {AVATARS.map((option, index) => (
                                    <button
                                        key={option}
                                        type="button"
                                        className={`avatar-option ${avatar === option ? "is-selected" : ""
                                            }`}
                                        aria-label={`Avatar ${index + 1}: ${option}`}
                                        aria-pressed={avatar === option}
                                        onClick={() => setAvatar(option)}
                                    >
                                        {option}
                                    </button>
                                ))}
                            </div>
                        </fieldset>

                        {error && (
                            <p className="form-error" role="alert">
                                {error}
                            </p>
                        )}

                        <button
                            className="button primary"
                            type="submit"
                            disabled={busy || !username || Boolean(usernameError)}
                        >
                            {busy ? "Creating your profile…" : "Save and continue"}
                        </button>
                    </fieldset>
                </form>
            </section>
        </main>
    );
}