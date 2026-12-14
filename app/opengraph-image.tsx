import { ImageResponse } from "next/og";

export const alt = "YT Automates — put your channel on the map";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#ebe2cf",
          color: "#25221c",
          padding: 56,
          border: "18px solid #25221c",
          fontFamily: "Georgia, serif",
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            backgroundImage:
              "linear-gradient(rgba(200,185,157,.4) 1px, transparent 1px), linear-gradient(90deg, rgba(200,185,157,.4) 1px, transparent 1px)",
            backgroundSize: "60px 60px",
          }}
        />
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div
              style={{
                width: 58,
                height: 58,
                border: "2px solid #25221c",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: "#f7f1e2",
                fontSize: 30,
              }}
            >
              ✳
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ fontSize: 30, fontWeight: 700, letterSpacing: -0.5 }}>
                YT AUTOMATES
              </div>
              <div style={{ fontSize: 14, letterSpacing: 5, color: "#7b7260" }}>
                CHANNEL ATLAS · EST. 2026
              </div>
            </div>
          </div>
          <div
            style={{
              border: "3px solid #a7462a",
              color: "#a7462a",
              padding: "10px 18px",
              fontSize: 18,
              letterSpacing: 4,
              transform: "rotate(-4deg)",
              display: "flex",
            }}
          >
            FREE · BYO KEY
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", maxWidth: 950 }}>
          <div style={{ fontSize: 22, letterSpacing: 6, color: "#a7462a", display: "flex" }}>
            FACELESS SHORTS, MADE IN YOUR BROWSER
          </div>
          <div
            style={{
              fontSize: 108,
              lineHeight: 1.02,
              letterSpacing: -3,
              fontWeight: 700,
              marginTop: 12,
              display: "flex",
              flexDirection: "column",
            }}
          >
            <span>Put your channel</span>
            <span style={{ color: "#a7462a" }}>on the map.</span>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
          {["IDEA", "SCRIPT", "VOICE", "RENDER", "UPLOAD"].map((label, index) => (
            <div key={label} style={{ display: "flex", alignItems: "center", gap: 22 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div
                  style={{
                    width: 16,
                    height: 16,
                    borderRadius: 99,
                    background: index === 4 ? "#2d534a" : "#a7462a",
                    display: "flex",
                  }}
                />
                <span style={{ fontSize: 19, letterSpacing: 3 }}>{label}</span>
              </div>
              {index < 4 ? (
                <div style={{ width: 38, borderTop: "2px dashed #a7462a", display: "flex" }} />
              ) : null}
            </div>
          ))}
        </div>
      </div>
    ),
    size
  );
}
