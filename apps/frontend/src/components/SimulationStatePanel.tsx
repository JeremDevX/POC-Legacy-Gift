import type {
  RecordTrustedContactResponseRequestDto,
  SimulationGiftDto,
  SimulationStateDto,
} from "@legacygift/shared";

import { StatusBadge } from "./StatusBadge";

type SimulationStatePanelProps = {
  defaultProviderMode: SimulationStateDto["defaultProviderMode"];
  gifts: SimulationGiftDto[];
  pendingAction: string | null;
  onCheckIn(gift: SimulationGiftDto): Promise<void>;
  onProviderCheck(gift: SimulationGiftDto): Promise<void>;
  onTrustedContactDecision(input: {
    contactId: string;
    decision: RecordTrustedContactResponseRequestDto["decision"];
    gift: SimulationGiftDto;
  }): Promise<void>;
};

export function SimulationStatePanel({
  defaultProviderMode,
  gifts,
  pendingAction,
  onCheckIn,
  onProviderCheck,
  onTrustedContactDecision,
}: SimulationStatePanelProps) {
  return (
    <section className="panel" aria-labelledby="current-state-title">
      <div className="panel__header">
        <div>
          <p className="eyebrow">Current state</p>
          <h2 id="current-state-title">Gift workflow comparator</h2>
        </div>
        <StatusBadge tone="muted">{`Default provider mode: ${defaultProviderMode}`}</StatusBadge>
      </div>

      {gifts.length === 0 ? (
        <p className="empty-state">
          No seeded gifts. Launch one of the seven scenarios to inspect the
          workflow, timing, and event journal.
        </p>
      ) : (
        <div className="gift-list">
          {gifts.map((gift) => (
            <article className="gift-card" key={gift.id}>
              <div className="gift-card__header">
                <div>
                  <h3>{gift.id}</h3>
                  <p className="muted">
                    {gift.strategy === "strategy-a"
                      ? "Check-in + worker + quorum"
                      : "Civil-status provider signal"}
                  </p>
                </div>
                <StatusBadge tone={statusTone[gift.status]}>
                  {gift.status}
                </StatusBadge>
              </div>

              <dl className="facts-grid">
                <Fact
                  label="Latest decision source"
                  value={gift.comparison.latestDecisionSource}
                />
                <Fact
                  label="Latest reason code"
                  value={gift.comparison.latestReasonCode ?? "none"}
                />
                <Fact
                  label="Workflow steps"
                  value={String(gift.comparison.stepCount)}
                />
                <Fact
                  label="Blocking events"
                  value={String(gift.comparison.blockingCount)}
                />
                <Fact
                  label="External dependencies"
                  value={String(gift.comparison.externalDependencyCount)}
                />
                <Fact
                  label="Pending decisions"
                  value={String(gift.comparison.pendingDecisionCount)}
                />
                <Fact
                  label="Next check-in due"
                  value={gift.nextCheckInDueAt ?? "n/a"}
                />
                <Fact
                  label="Escalation started"
                  value={gift.escalationStartedAt ?? "n/a"}
                />
                <Fact
                  label="Attempt started"
                  value={gift.triggerAttempt?.startedAt ?? "n/a"}
                />
                <Fact
                  label="Attempt resolved"
                  value={gift.triggerAttempt?.resolvedAt ?? "n/a"}
                />
              </dl>

              {gift.strategy === "strategy-a" ? (
                <div className="gift-section">
                  <h4>Trusted-contact workflow</h4>
                  <p className="muted">
                    Decision stays local but depends on a quorum when the owner
                    misses the check-in window.
                  </p>

                  {gift.checkInPolicy ? (
                    <p className="muted">
                      Interval {gift.checkInPolicy.intervalDays} day(s), grace{" "}
                      {gift.checkInPolicy.gracePeriodHours} hour(s), quorum{" "}
                      {gift.checkInPolicy.quorumRequired}/
                      {gift.trustedContacts.length}.
                    </p>
                  ) : null}

                  <div className="action-row">
                    <button
                      className="button button--primary"
                      disabled={
                        Boolean(pendingAction) ||
                        gift.status === "blocked" ||
                        gift.status === "triggered"
                      }
                      onClick={() => void onCheckIn(gift)}
                      type="button"
                    >
                      {pendingAction === `check-in:${gift.id}`
                        ? "Recording..."
                        : "Record check-in"}
                    </button>
                  </div>

                  <ul className="contact-list">
                    {gift.trustedContacts.map((contact) => (
                      <li className="contact-row" key={contact.id}>
                        <div>
                          <strong>{contact.displayName}</strong>
                          <p className="muted">
                            {contact.id} · {contact.decision}
                            {contact.respondedAt
                              ? ` · ${contact.respondedAt}`
                              : ""}
                          </p>
                        </div>
                        <div className="action-row">
                          <button
                            className="button button--secondary"
                            disabled={
                              Boolean(pendingAction) ||
                              gift.status !== "quorum-pending" ||
                              contact.decision !== "pending"
                            }
                            onClick={() =>
                              void onTrustedContactDecision({
                                contactId: contact.id,
                                decision: "approved",
                                gift,
                              })
                            }
                            type="button"
                          >
                            Approve
                          </button>
                          <button
                            className="button button--secondary"
                            disabled={
                              Boolean(pendingAction) ||
                              gift.status !== "quorum-pending" ||
                              contact.decision !== "pending"
                            }
                            onClick={() =>
                              void onTrustedContactDecision({
                                contactId: contact.id,
                                decision: "rejected",
                                gift,
                              })
                            }
                            type="button"
                          >
                            Reject
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : (
                <div className="gift-section">
                  <h4>External dependency</h4>
                  <p className="muted">
                    Strategy B stays observable by exposing provider latency,
                    uncertainty, and the exact reason code behind the current
                    decision.
                  </p>
                  <dl className="facts-grid">
                    <Fact
                      label="Provider mode"
                      value={gift.civilStatusSignal?.mode ?? "scenario default"}
                    />
                    <Fact
                      label="Provider outcome"
                      value={gift.civilStatusSignal?.outcome ?? "not checked"}
                    />
                    <Fact
                      label="Observed at"
                      value={gift.civilStatusSignal?.observedAt ?? "n/a"}
                    />
                    <Fact
                      label="Uncertainty"
                      value={gift.civilStatusSignal?.uncertainty ?? "none"}
                    />
                    <Fact
                      label="Signal summary"
                      value={
                        gift.civilStatusSignal?.summary ??
                        "No provider response yet."
                      }
                    />
                    <Fact
                      label="Response delay"
                      value={
                        gift.civilStatusSignal
                          ? `${gift.civilStatusSignal.responseDelayMs} ms`
                          : "n/a"
                      }
                    />
                  </dl>
                  <div className="action-row">
                    <button
                      className="button button--primary"
                      disabled={
                        Boolean(pendingAction) ||
                        gift.status === "blocked" ||
                        gift.status === "triggered"
                      }
                      onClick={() => void onProviderCheck(gift)}
                      type="button"
                    >
                      {pendingAction === `provider-check:${gift.id}`
                        ? "Checking..."
                        : "Run provider check"}
                    </button>
                  </div>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

const statusTone: Record<
  SimulationGiftDto["status"],
  "danger" | "info" | "muted" | "success" | "warning"
> = {
  blocked: "danger",
  "check-in-overdue": "warning",
  monitoring: "info",
  "provider-pending": "warning",
  "provider-unavailable": "danger",
  "quorum-pending": "warning",
  triggered: "success",
};
