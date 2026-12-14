import { ticker } from "@/lib/content";

export function Ticker() {
  const group = (key: string) => (
    <div className="ticker__group" aria-hidden={key === "b" ? "true" : undefined}>
      {ticker.map((item) => (
        <span key={`${key}-${item}`}>{item}</span>
      ))}
    </div>
  );

  return (
    <div className="ticker" role="presentation">
      <div className="ticker__track">
        {group("a")}
        {group("b")}
      </div>
    </div>
  );
}
