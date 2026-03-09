type StatusBadgeProps = {
  children: string;
  tone: "danger" | "info" | "muted" | "success" | "warning";
};

export function StatusBadge({ children, tone }: StatusBadgeProps) {
  return <span className={`badge badge--${tone}`}>{children}</span>;
}
