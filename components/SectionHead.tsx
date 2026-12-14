import type { ReactNode } from "react";

type SectionHeadProps = {
  kicker: string;
  title: ReactNode;
  lead: ReactNode;
  coord?: string;
  titleId?: string;
};

export function SectionHead({ kicker, title, lead, coord, titleId }: SectionHeadProps) {
  return (
    <div className="section-head">
      <div>
        <p className="kicker">
          <span className="dot" />
          {kicker}
        </p>
        <h2 id={titleId}>{title}</h2>
      </div>
      <div>
        <p className="lead">{lead}</p>
        {coord ? (
          <p className="mono section-head__coord">
            <span aria-hidden="true">⌖</span> {coord}
          </p>
        ) : null}
      </div>
    </div>
  );
}
