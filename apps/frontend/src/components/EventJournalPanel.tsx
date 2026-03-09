import type { SimulationEventDto } from "@legacygift/shared";

import { StatusBadge } from "./StatusBadge";

type EventJournalPanelProps = {
  events: SimulationEventDto[];
  pendingAction: string | null;
};

export function EventJournalPanel({
  events,
  pendingAction,
}: EventJournalPanelProps) {
  return (
    <section className="panel" aria-labelledby="event-journal-title">
      <div className="panel__header">
        <div>
          <p className="eyebrow">Observability</p>
          <h2 id="event-journal-title">Event journal</h2>
        </div>
        <StatusBadge tone={events.length === 0 ? "muted" : "info"}>
          {events.length === 0 ? "No events yet" : `${events.length} event(s)`}
        </StatusBadge>
      </div>

      {pendingAction === "load" && events.length === 0 ? (
        <p className="empty-state">Loading events...</p>
      ) : events.length === 0 ? (
        <p className="empty-state">
          The journal will fill once a scenario is launched and actions are
          executed.
        </p>
      ) : (
        <div className="event-list" role="log">
          {events.map((event) => (
            <article
              className="event-card"
              key={`${event.giftId}-${event.sequence}`}
            >
              <div className="event-card__header">
                <strong>{event.type}</strong>
                <StatusBadge tone="muted">{event.status}</StatusBadge>
              </div>
              <p className="muted">
                {event.at} · {event.giftId} · {event.strategy} · source:{" "}
                {event.source}
              </p>
              <p>
                {event.reasonCode ?? "no-reason-code"}
                {event.reason ? ` · ${event.reason}` : ""}
              </p>
              {event.detail ? (
                <pre className="event-detail">
                  {JSON.stringify(event.detail, null, 2)}
                </pre>
              ) : null}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
