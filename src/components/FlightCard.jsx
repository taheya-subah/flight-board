export default function FlightCard({ flight }) {
    const dateLabel = new Intl.DateTimeFormat("en-AU", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "UTC",
    }).format(new Date(`${flight.date}T00:00:00Z`));

    return (
        <article className="flight-card">
            <div className="flight-card-top">
                <span>{flight.airline}</span>
                {flight.number && (
                    <span className="flight-number">{flight.number}</span>
                )}
            </div>

            <div className="flight-route">
                <div>
                    <strong>{flight.departure.code}</strong>
                    <span>{flight.departure.city}</span>
                </div>

                <span className="flight-arrow" aria-label="to">
                    →
                </span>

                <div className="flight-destination">
                    <strong>{flight.arrival.code}</strong>
                    <span>{flight.arrival.city}</span>
                </div>
            </div>

            {flight.aircraft && (
                <div className="flight-aircraft">
                    <span>Aircraft</span>
                    <strong>{flight.aircraft}</strong>
                </div>
            )}

            <div className="flight-card-bottom">
                <span>Departure date</span>
                <time dateTime={flight.date}>{dateLabel}</time>
            </div>
        </article>
    );
}