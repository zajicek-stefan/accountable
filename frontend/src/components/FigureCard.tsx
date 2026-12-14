import type { ReactNode } from "react";

interface Props {
  label: string;
  icon: ReactNode;
  iconBackground?: string;
  /** The figure itself, e.g. "$184,500". */
  value: string;
  /** Unit after the figure, e.g. "USD". */
  unit?: string;
  /** Extra content beside the label, such as a change chip. */
  aside?: ReactNode;
  hero?: boolean;
  children?: ReactNode;
}

export function FigureCard({ label, icon, iconBackground, value, unit, aside, hero, children }: Props) {
  return (
    <div className={`panel figure${hero ? " hero" : ""}`} data-testid={`figure-${label}`}>
      {hero && <div className="hero-glow" />}
      <p className="label">
        <span className="icon" style={iconBackground ? { background: iconBackground } : undefined}>{icon}</span>
        {label}
        {aside}
      </p>
      <p className="value">
        {value}
        {unit && <small>{unit}</small>}
      </p>
      {children}
    </div>
  );
}
