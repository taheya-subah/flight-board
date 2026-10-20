import { useState } from "react";
import FlightCard from "../components/FlightCard.jsx";
import useCloudBoard from "../lib/useCloudBoard.js";
import ProfileSetup from "../components/ProfileSetup.jsx";

const STORAGE_KEY = "flight-board-demo-v1";

const DEFAULT_VISIBILITY = {
    countryOfOrigin: false,
    favourites: false,
    visitedPlaces: false,
    visitedAirports: false,
    flights: false,
};

const AVATARS = ["✈️", "🌍", "🧳", "☁️", "🛫", "🧭"];

const COUNTRIES = [
    "Australia",
    "Bangladesh",
    "Japan",
    "Malaysia",
    "Singapore",
    "United Kingdom",
];

const PLACES = [
    "Dhaka, Bangladesh",
    "Tokyo, Japan",
    "Singapore",
    "Sydney, Australia",
    "Melbourne, Australia",
    "Kuala Lumpur, Malaysia",
    "London, United Kingdom",
];

const AIRPORTS = [
    { code: "SIN", city: "Singapore", name: "Changi" },
    { code: "DAC", city: "Dhaka", name: "Hazrat Shahjalal" },
    { code: "HND", city: "Tokyo", name: "Haneda" },
    { code: "NRT", city: "Tokyo", name: "Narita" },
    { code: "SYD", city: "Sydney", name: "Sydney" },
    { code: "MEL", city: "Melbourne", name: "Melbourne" },
    { code: "KUL", city: "Kuala Lumpur", name: "Kuala Lumpur" },
    { code: "LHR", city: "London", name: "Heathrow" },
];

const AIRLINES = [
    "Singapore Airlines",
    "Qantas",
    "Biman Bangladesh Airlines",
    "Emirates",
    "Qatar Airways",
    "Malaysia Airlines",
    "ANA",
    "Japan Airlines",
];

const AIRCRAFT = [
    "Airbus A320",
    "Airbus A330",
    "Airbus A350",
    "Airbus A380",
    "Boeing 737",
    "Boeing 747",
    "Boeing 777",
    "Boeing 787",
];

const INTERESTS = [
    "Aviation",
    "Food trips",
    "City breaks",
    "Nature",
    "Photography",
    "Solo travel",
    "History",
    "Plane spotting",
];

const INITIAL_DATA = {
    profile: {
        username: "Tay",
        avatar: "✈️",
        bio: "Aviation enthusiast, window-seat person, and always up for a food trip.",
        countryOfOrigin: "Australia",
        visitedPlaces: ["Dhaka, Bangladesh", "Tokyo, Japan"],
        visitedAirports: ["SIN", "DAC", "HND"],
        preferences: {
            destination: "Tokyo, Japan",
            airline: "Singapore Airlines",
            aircraft: "Airbus A350",
            interests: ["Aviation", "Food trips", "City breaks"],
        },
    },
    flights: [
        {
            id: "demo-flight-1",
            airline: "Singapore Airlines",
            number: "SQ446",
            departure: { code: "SIN", city: "Singapore" },
            arrival: { code: "DAC", city: "Dhaka" },
            date: "2025-06-08",
        },
        {
            id: "demo-flight-2",
            airline: "Singapore Airlines",
            number: "",
            departure: { code: "HND", city: "Tokyo" },
            arrival: { code: "SIN", city: "Singapore" },
            date: "2024-11-14",
        },
    ],
};

function loadData() {
    try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));

        if (
            saved?.version === 1 &&
            typeof saved.profile?.username === "string" &&
            saved.profile.preferences &&
            Array.isArray(saved.profile.preferences.interests) &&
            Array.isArray(saved.profile.visitedPlaces) &&
            Array.isArray(saved.profile.visitedAirports) &&
            Array.isArray(saved.flights)
        ) {
            return saved;
        }
    } catch {
        // Start with sample data if storage is unavailable or unreadable.
    }

    return INITIAL_DATA;
}

function localToday() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function SelectField({
    label,
    value,
    options,
    onChange,
    required = false,
}) {
    const [query, setQuery] = useState("");
    const [isOpen, setIsOpen] = useState(false);

    const normalizedOptions = options.map((option) =>
        typeof option === "string"
            ? { value: option, label: option }
            : option
    );

    const selectedOption = normalizedOptions.find(
        (option) => option.value === value
    );

    const matches = normalizedOptions.filter((option) =>
        option.label.toLowerCase().includes(query.trim().toLowerCase())
    );

    function choose(option) {
        onChange(option.value);
        setQuery("");
        setIsOpen(false);
    }

    return (
        <div className="single-picker">
            <span className="single-picker-label">
                {label}
                {required && <span aria-hidden="true"> *</span>}
            </span>

            <button
                className="single-picker-trigger"
                type="button"
                aria-label={`${label}: ${selectedOption?.label || value || "Choose an option"}`}
                aria-expanded={isOpen}
                onClick={() => {
                    setQuery("");
                    setIsOpen((current) => !current);
                }}
            >
                <span>
                    {selectedOption?.label || value || "Choose an option"}
                </span>
                <span aria-hidden="true">{isOpen ? "▴" : "▾"}</span>
            </button>

            {isOpen && (
                <div className="single-picker-panel">
                    <label className="field">
                        <span className="sr-only">Search {label}</span>
                        <input
                            type="search"
                            value={query}
                            onChange={(event) => setQuery(event.target.value)}
                            onKeyDown={(event) => {
                                if (event.key === "Enter") {
                                    event.preventDefault();
                                }

                                if (event.key === "Escape") {
                                    event.preventDefault();
                                    setIsOpen(false);
                                }
                            }}
                            placeholder="Type to search…"
                            autoComplete="off"
                            autoFocus
                        />
                    </label>

                    <ul className="single-picker-options">
                        {!required && (
                            <li>
                                <button
                                    type="button"
                                    onClick={() => choose({ value: "" })}
                                >
                                    Not selected
                                </button>
                            </li>
                        )}

                        {matches.map((option) => (
                            <li key={option.value}>
                                <button
                                    type="button"
                                    className={option.value === value ? "is-selected" : ""}
                                    onClick={() => choose(option)}
                                >
                                    <span>{option.label}</span>
                                    {option.value === value && (
                                        <span aria-hidden="true">✓</span>
                                    )}
                                </button>
                            </li>
                        ))}
                    </ul>

                    {matches.length === 0 && (
                        <p className="picker-empty" role="status">
                            No matches in the current list.
                        </p>
                    )}
                </div>
            )}
        </div>
    );
}

function ChipPicker({ label, options, selected, onChange }) {
    function toggle(value) {
        onChange(
            selected.includes(value)
                ? selected.filter((item) => item !== value)
                : [...selected, value]
        );
    }

    return (
        <fieldset className="chip-picker">
            <legend>{label}</legend>

            <div className="chip-options">
                {options.map((option) => {
                    const value = typeof option === "string" ? option : option.value;
                    const label = typeof option === "string" ? option : option.label;
                    const isSelected = selected.includes(value);

                    return (
                        <button
                            key={value}
                            type="button"
                            className={`choice-chip ${isSelected ? "is-selected" : ""}`}
                            aria-pressed={isSelected}
                            onClick={() => toggle(value)}
                        >
                            {isSelected && <span aria-hidden="true">✓ </span>}
                            {label}
                        </button>
                    );
                })}
            </div>
        </fieldset>
    );
}

function SearchMultiSelect({ label, options, selected, onChange }) {
    const [query, setQuery] = useState("");

    const normalizedOptions = options.map((option) =>
        typeof option === "string"
            ? { value: option, label: option }
            : option
    );

    const searchTerm = query.trim().toLowerCase();

    const matches = normalizedOptions.filter(
        (option) =>
            !selected.includes(option.value) &&
            option.label.toLowerCase().includes(searchTerm)
    );

    const visibleMatches = matches.slice(0, 8);

    function addItem(value) {
        onChange([...selected, value]);
        setQuery("");
    }

    function removeItem(value) {
        onChange(selected.filter((item) => item !== value));
    }

    return (
        <fieldset className="search-picker">
            <legend>{label}</legend>

            <label className="field">
                <span className="sr-only">Search {label.toLowerCase()}</span>
                <input
                    type="search"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    onKeyDown={(event) => {
                        if (event.key === "Enter") {
                            event.preventDefault();
                        }
                    }}
                    placeholder={`Search ${label.toLowerCase()}…`}
                    autoComplete="off"
                />
            </label>

            {selected.length > 0 ? (
                <ul className="selected-chips">
                    {selected.map((value) => {
                        const option = normalizedOptions.find(
                            (item) => item.value === value
                        );

                        const itemLabel = option?.label ?? value;

                        return (
                            <li key={value}>
                                <span>{itemLabel}</span>
                                <button
                                    type="button"
                                    onClick={() => removeItem(value)}
                                    aria-label={`Remove ${itemLabel}`}
                                >
                                    ×
                                </button>
                            </li>
                        );
                    })}
                </ul>
            ) : (
                <p className="empty-copy">Nothing selected yet.</p>
            )}

            {searchTerm && (
                <div className="search-results">
                    <p className="search-result-count" role="status">
                        {matches.length === 0
                            ? "No new matches in the current list."
                            : `Showing ${visibleMatches.length} of ${matches.length} matches`}
                    </p>

                    <ul>
                        {visibleMatches.map((option) => (
                            <li key={option.value}>
                                <button
                                    type="button"
                                    onClick={() => addItem(option.value)}
                                >
                                    <span>{option.label}</span>
                                    <span className="search-add-label">+ Add</span>
                                </button>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </fieldset>
    );
}

function Tags({ items, emptyText }) {
    if (items.length === 0) {
        return <p className="empty-copy">{emptyText}</p>;
    }

    return (
        <ul className="tag-list">
            {items.map((item) => (
                <li key={item}>{item}</li>
            ))}
        </ul>
    );
}

function ProfileEditor({ profile, onSave, onCancel }) {
    const [draft, setDraft] = useState(() => ({
        ...profile,
        preferences: { ...profile.preferences },
        visibility: {
            ...DEFAULT_VISIBILITY,
            ...profile.visibility,
        },
    }));

    function update(field, value) {
        setDraft((current) => ({ ...current, [field]: value }));
    }

    function updatePreference(field, value) {
        setDraft((current) => ({
            ...current,
            preferences: { ...current.preferences, [field]: value },
        }));
    }

    function submit(event) {
        event.preventDefault();

        if (!draft.displayName.trim()) return;

        onSave({
            ...draft,
            displayName: draft.displayName.trim(),
            bio: draft.bio.trim(),
        });
    }

    return (
        <form className="editor-panel" onSubmit={submit}>
            <h2>Edit your travel board</h2>
            <p className="form-help">
                Select a chip to add it. Select it again to remove it.
            </p>

            <fieldset className="chip-picker">
                <legend>Choose your avatar</legend>
                <div className="chip-options">
                    {AVATARS.map((avatar, index) => (
                        <button
                            key={avatar}
                            type="button"
                            className={`avatar-option ${draft.avatar === avatar ? "is-selected" : ""
                                }`}
                            aria-label={`Avatar ${index + 1}: ${avatar}`}
                            aria-pressed={draft.avatar === avatar}
                            onClick={() => update("avatar", avatar)}
                        >
                            {avatar}
                        </button>
                    ))}
                </div>
            </fieldset>

            <div className="form-grid">
                <label className="field">
                    <span>Display name</span>
                    <input
                        value={draft.displayName || ""}
                        onChange={(event) => update("displayName", event.target.value)}
                        required
                        maxLength={50}
                        pattern=".*\S.*"
                    />
                    <small>@{draft.username} · username fixed for now</small>
                </label>

                <SelectField
                    label="Originally from · optional"
                    value={draft.countryOfOrigin}
                    options={COUNTRIES}
                    onChange={(value) => update("countryOfOrigin", value)}
                />
            </div>

            <label className="field">
                <span>Bio · optional</span>
                <textarea
                    value={draft.bio}
                    onChange={(event) => update("bio", event.target.value)}
                    rows={3}
                    maxLength={240}
                    placeholder="A little about you and how you travel"
                />
                <small>{draft.bio.length}/240 characters</small>
            </label>

            <div className="form-grid">
                <SelectField
                    label="Favourite destination"
                    value={draft.preferences.destination}
                    options={PLACES}
                    onChange={(value) => updatePreference("destination", value)}
                />

                <SelectField
                    label="Favourite airline"
                    value={draft.preferences.airline}
                    options={AIRLINES}
                    onChange={(value) => updatePreference("airline", value)}
                />

                <SelectField
                    label="Favourite aircraft"
                    value={draft.preferences.aircraft}
                    options={AIRCRAFT}
                    onChange={(value) => updatePreference("aircraft", value)}
                />
            </div>

            <ChipPicker
                label="Travel interests"
                options={INTERESTS}
                selected={draft.preferences.interests}
                onChange={(value) => updatePreference("interests", value)}
            />

            <SearchMultiSelect
                label="Places visited"
                options={PLACES}
                selected={draft.visitedPlaces}
                onChange={(value) => update("visitedPlaces", value)}
            />

            <SearchMultiSelect
                label="Airports visited"
                options={AIRPORTS.map((airport) => ({
                    value: airport.code,
                    label: `${airport.code} · ${airport.city} · ${airport.name}`,
                }))}
                selected={draft.visitedAirports}
                onChange={(value) => update("visitedAirports", value)}
            />

            <fieldset className="visibility-settings">
                <legend>What can other people see?</legend>

                <p className="form-help">
                    Your avatar, username and bio are visible. Choose which other
                    sections to include.
                </p>

                {[
                    ["countryOfOrigin", "Originally from"],
                    ["favourites", "Favourites and travel interests"],
                    ["visitedPlaces", "Places visited"],
                    ["visitedAirports", "Airports visited"],
                    ["flights", "Past flights"],
                ].map(([key, label]) => (
                    <label className="visibility-option" key={key}>
                        <input
                            type="checkbox"
                            checked={draft.visibility[key]}
                            onChange={(event) => {
                                const checked = event.target.checked;

                                setDraft((current) => ({
                                    ...current,
                                    visibility: {
                                        ...current.visibility,
                                        [key]: checked,
                                    },
                                }));
                            }}
                        />
                        <span>{label}</span>
                    </label>
                ))}
            </fieldset>

            <div className="form-actions">
                <button className="button primary" type="submit">
                    Save changes
                </button>
                <button className="button secondary" type="button" onClick={onCancel}>
                    Cancel
                </button>
            </div>
        </form>
    );
}

function FlightEditor({ flight, onSave, onCancel }) {
    const [draft, setDraft] = useState({
        airline: flight?.airline ?? "",
        number: flight?.number ?? "",
        departure: flight?.departure.code ?? "",
        arrival: flight?.arrival.code ?? "",
        date: flight?.date ?? "",
        aircraft: flight?.aircraft ?? "",
    });

    const [error, setError] = useState("");

    function update(field, value) {
        setDraft((current) => ({ ...current, [field]: value }));
        setError("");
    }

    function submit(event) {
        event.preventDefault();

        if (!draft.airline || !draft.departure || !draft.arrival) {
            setError("Choose an airline, departure airport and arrival airport.");
            return;
        }

        if (draft.departure === draft.arrival) {
            setError("Choose different departure and arrival airports.");
            return;
        }

        if (draft.date > localToday()) {
            setError("Choose today or an earlier date for a past flight.");
            return;
        }

        const departure = AIRPORTS.find(
            (airport) => airport.code === draft.departure
        );

        const arrival = AIRPORTS.find(
            (airport) => airport.code === draft.arrival
        );

        onSave({
            id: flight?.id ?? crypto.randomUUID(),
            airline: draft.airline,
            number: draft.number.replace(/\s+/g, "").toUpperCase(),
            departure: { code: departure.code, city: departure.city },
            arrival: { code: arrival.code, city: arrival.city },
            date: draft.date,
            aircraft: draft.aircraft,
        });
    }

    const airportOptions = AIRPORTS.map((airport) => ({
        value: airport.code,
        label: `${airport.code} · ${airport.city} · ${airport.name}`,
    }));

    return (
        <form className="editor-panel" onSubmit={submit}>
            <h3 className="form-title">
                {flight ? "Edit flight" : "Add a past flight"}
            </h3>

            <div className="form-grid">
                <SelectField
                    label="Airline"
                    value={draft.airline}
                    options={AIRLINES}
                    onChange={(value) => update("airline", value)}
                    required
                />

                <label className="field">
                    <span>Flight number · optional</span>
                    <input
                        value={draft.number}
                        onChange={(event) => update("number", event.target.value)}
                        placeholder="e.g. SQ446"
                        maxLength={12}
                    />
                </label>

                <SelectField
                    label="Departure airport"
                    value={draft.departure}
                    options={airportOptions}
                    onChange={(value) => update("departure", value)}
                    required
                />

                <SelectField
                    label="Arrival airport"
                    value={draft.arrival}
                    options={airportOptions}
                    onChange={(value) => update("arrival", value)}
                    required
                />

                <label className="field">
                    <span>Local departure date</span>
                    <input
                        type="date"
                        value={draft.date}
                        max={localToday()}
                        onChange={(event) => update("date", event.target.value)}
                        required
                    />
                </label>

                <SelectField
                    label="Aircraft type · optional"
                    value={draft.aircraft}
                    options={AIRCRAFT}
                    onChange={(value) => update("aircraft", value)}
                />
            </div>

            {error && <p className="form-error" role="alert">{error}</p>}

            <div className="form-actions">
                <button className="button primary" type="submit">
                    Save flight
                </button>
                <button className="button secondary" type="button" onClick={onCancel}>
                    Cancel
                </button>
            </div>
        </form>
    );
}

export default function ProfilePage({ userId }) {
    const {
        data,
        saveData,
        completeSetup,
        loading,
        loadError,
        saveError,
        saving,
        hasSaved,
    } = useCloudBoard(userId);
    const [editingProfile, setEditingProfile] = useState(false);
    const [previewPublic, setPreviewPublic] = useState(false);
    const [addingFlight, setAddingFlight] = useState(false);
    const [editingFlight, setEditingFlight] = useState(null);
    const [flightOrder, setFlightOrder] = useState("newest");

    if (loading) {
        return (
            <main className="profile-page">
                <p role="status">Loading your board…</p>
            </main>
        );
    }

    if (loadError || !data) {
        return (
            <main className="profile-page">
                <p className="storage-warning" role="alert">
                    {loadError || "Couldn't load your board."}
                </p>

                <button
                    className="button secondary"
                    type="button"
                    onClick={() => window.location.reload()}
                >
                    Retry loading
                </button>
            </main>
        );
    }

    if (data.onboardingComplete !== true) {
        return (
            <ProfileSetup
                profile={data.profile}
                onComplete={completeSetup}
            />
        );
    }

    const { profile, flights } = data;

    const visibility = {
        ...DEFAULT_VISIBILITY,
        ...profile.visibility,
    };

    function canShow(section) {
        return !previewPublic || visibility[section];
    }

    const sortedFlights = [...flights].sort((a, b) =>
        flightOrder === "newest"
            ? b.date.localeCompare(a.date)
            : a.date.localeCompare(b.date)
    );



    function saveProfile(nextProfile) {
        saveData({ ...data, profile: nextProfile });
        setEditingProfile(false);
    }

    function addFlight(flight) {
        const nextFlights = [flight, ...flights].sort((a, b) =>
            b.date.localeCompare(a.date)
        );

        saveData({ ...data, flights: nextFlights });
        setAddingFlight(false);
    }

    function updateFlight(updatedFlight) {
        const nextFlights = flights
            .map((flight) =>
                flight.id === updatedFlight.id ? updatedFlight : flight
            )
            .sort((a, b) => b.date.localeCompare(a.date));

        saveData({ ...data, flights: nextFlights });
        setEditingFlight(null);
    }

    function removeFlight(flight) {
        const confirmed = window.confirm(
            `Remove ${flight.departure.code} → ${flight.arrival.code} on ${flight.date}?`
        );

        if (!confirmed) return;

        saveData({
            ...data,
            flights: flights.filter((item) => item.id !== flight.id),
        });
    }

    const airportLabels = profile.visitedAirports.map((code) => {
        const airport = AIRPORTS.find((item) => item.code === code);
        return airport ? `${code} · ${airport.city}` : code;
    });

    return (
        <div className="app-shell">
            <header className="site-header">
                <a className="brand" href="/">
                    <span aria-hidden="true">✈</span>
                    Flight Board
                </a>
                <span className="demo-label">My board</span>
            </header>

            <main className="profile-page">
                {previewPublic && (
                    <div className="preview-notice" role="status">
                        Public board preview — showing your saved visibility settings.
                        This does not publish your profile.
                    </div>
                )}
                <div className="cloud-save-status">
                    <p role="status">
                        {saving
                            ? "Saving… Keep this page open until saved."
                            : saveError
                                ? "Changes not saved"
                                : hasSaved
                                    ? "Saved to your account"
                                    : "Edit your profile and save to create your board."}
                    </p>

                    {saveError && (
                        <>
                            <p className="storage-warning" role="alert">
                                {saveError}
                            </p>

                            <button
                                className="button secondary"
                                type="button"
                                disabled={saving}
                                onClick={() => saveData(data)}
                            >
                                Retry saving
                            </button>
                        </>
                    )}
                </div>

                <section className="profile-header" aria-labelledby="profile-name">
                    <div className="profile-cover" aria-hidden="true" />

                    <div className="profile-intro">
                        <div className="avatar" aria-label="Selected avatar">
                            {profile.avatar}
                        </div>

                        <div className="profile-title-row">
                            <div>
                                <p className="eyebrow">TRAVEL BOARD</p>
                                <h1 id="profile-name">{profile.displayName}</h1>
                                <p className="profile-handle">@{profile.username}</p>
                            </div>

                            <div className="profile-controls">
                                {!previewPublic && (
                                    <button
                                        className="button secondary"
                                        type="button"
                                        onClick={() => setEditingProfile(true)}
                                        disabled={editingProfile}
                                    >
                                        Edit profile
                                    </button>
                                )}

                                <button
                                    className="button secondary"
                                    type="button"
                                    disabled={editingProfile || addingFlight || Boolean(editingFlight)}
                                    onClick={() => setPreviewPublic((current) => !current)}
                                >
                                    {previewPublic ? "Back to my board" : "Preview public board"}
                                </button>
                            </div>
                        </div>

                        {profile.bio && <p className="profile-bio">{profile.bio}</p>}

                        {profile.countryOfOrigin && canShow("countryOfOrigin") && (
                            <p className="profile-origin">
                                Originally from <strong>{profile.countryOfOrigin}</strong>
                            </p>
                        )}

                        <div className="profile-social" aria-label="Social counts">
                            <div className="social-stat">
                                <strong>0</strong>
                                <span>Friends</span>
                            </div>

                            <div className="social-stat">
                                <strong>0</strong>
                                <span>Followers</span>
                            </div>

                            <div className="social-stat">
                                <strong>0</strong>
                                <span>Following</span>
                            </div>
                        </div>
                    </div>
                </section>

                {editingProfile && (
                    <ProfileEditor
                        profile={profile}
                        onSave={saveProfile}
                        onCancel={() => setEditingProfile(false)}
                    />
                )}

                <div className="board-layout">
                    <div
                        className="board-details"
                        hidden={
                            !canShow("favourites") &&
                            !canShow("visitedPlaces") &&
                            !canShow("visitedAirports")
                        }
                    >
                        <section
                            className="board-card"
                            hidden={!canShow("favourites")}
                        >
                            <h2>My favourites</h2>

                            <dl className="favourites-list">
                                <div>
                                    <dt>Destination</dt>
                                    <dd>{profile.preferences.destination || "Not selected"}</dd>
                                </div>
                                <div>
                                    <dt>Airline</dt>
                                    <dd>{profile.preferences.airline || "Not selected"}</dd>
                                </div>
                                <div>
                                    <dt>Aircraft</dt>
                                    <dd>{profile.preferences.aircraft || "Not selected"}</dd>
                                </div>
                            </dl>

                            <h3>Travel interests</h3>
                            <Tags
                                items={profile.preferences.interests}
                                emptyText="No interests selected yet."
                            />
                        </section>

                        <section
                            className="board-card"
                            hidden={!canShow("visitedPlaces")}
                        >
                            <h2>Places visited</h2>
                            <Tags
                                items={profile.visitedPlaces}
                                emptyText="No places added yet."
                            />
                        </section>

                        <section
                            className="board-card"
                            hidden={!canShow("visitedAirports")}
                        >
                            <h2>Airports visited</h2>
                            <Tags
                                items={airportLabels}
                                emptyText="No airports added yet."
                            />
                        </section>
                    </div>

                    <section
                        className="flights-section"
                        aria-labelledby="flights-title"
                        hidden={!canShow("flights")}
                    >
                        <div className="section-heading">
                            <div>
                                <p className="eyebrow">THE JOURNEY SO FAR</p>
                                <h2 id="flights-title">Past flights</h2>
                                <p className="flight-count">{flights.length} logged</p>
                            </div>

                            <button
                                className="button primary"
                                type="button"
                                hidden={previewPublic}
                                onClick={() => {
                                    setEditingFlight(null);
                                    setAddingFlight(true);
                                }}
                                disabled={addingFlight}
                            >
                                + Add flight
                            </button>
                        </div>

                        {addingFlight && (
                            <FlightEditor
                                onSave={addFlight}
                                onCancel={() => setAddingFlight(false)}
                            />
                        )}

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
                            {flights.length === 0 && (
                                <div className="board-card">
                                    <h3 className="form-title">Your travel history starts here</h3>
                                    <p className="empty-copy">
                                        Add a past flight to create your first flight card.
                                    </p>
                                </div>
                            )}

                            {sortedFlights.map((flight) => (
                                <div key={flight.id}>
                                    {editingFlight?.id === flight.id ? (
                                        <FlightEditor
                                            flight={flight}
                                            onSave={updateFlight}
                                            onCancel={() => setEditingFlight(null)}
                                        />
                                    ) : (
                                        <>
                                            <FlightCard flight={flight} />

                                            <div className="flight-actions" hidden={previewPublic}>
                                                <button
                                                    className="button secondary"
                                                    type="button"
                                                    aria-label={`Edit flight from ${flight.departure.code} to ${flight.arrival.code} on ${flight.date}`}
                                                    onClick={() => {
                                                        setAddingFlight(false);
                                                        setEditingFlight(flight);
                                                    }}
                                                >
                                                    Edit flight
                                                </button>

                                                <button
                                                    className="remove-button"
                                                    type="button"
                                                    aria-label={`Remove flight from ${flight.departure.code} to ${flight.arrival.code} on ${flight.date}`}
                                                    onClick={() => removeFlight(flight)}
                                                >
                                                    Remove flight
                                                </button>
                                            </div>
                                        </>
                                    )}
                                </div>
                            ))}
                        </div>
                    </section>
                </div>
            </main>
        </div>
    );
}