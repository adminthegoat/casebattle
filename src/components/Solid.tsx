import { Crown, Star } from "lucide-react";
const faces = [
  [4],
  [0, 8],
  [0, 4, 8],
  [0, 2, 6, 8],
  [0, 2, 4, 6, 8],
  [0, 2, 3, 5, 6, 8],
];
const rotations = [
  [0, 0],
  [0, 90],
  [90, 0],
  [-90, 0],
  [0, -90],
  [0, 180],
];
export function Solid({
  dice,
  active,
  result,
}: {
  dice: boolean;
  active: boolean;
  result?: number;
}) {
  const [x, y] = dice ? rotations[(result ?? 5) - 1] : [result ? 180 : 0, 0];
  return (
    <div className="throw" aria-hidden>
      <div className={"tilt " + (active ? "launch" : "")}>
        <div
          className={"solid " + (dice ? "cube" : "token")}
          style={{ transform: "rotateY(" + -y + "deg) rotateX(" + -x + "deg)" }}
        >
          {dice ? (
            faces.map((dots, i) => (
              <div
                key={i}
                style={{
                  transform:
                    "rotateX(" +
                    rotations[i][0] +
                    "deg) rotateY(" +
                    rotations[i][1] +
                    "deg) translateZ(42px)",
                }}
              >
                {Array.from({ length: 9 }, (_, j) => (
                  <i
                    key={j}
                    style={{
                      visibility: dots.includes(j) ? "visible" : "hidden",
                    }}
                  />
                ))}
              </div>
            ))
          ) : (
            <>
              {Array.from({ length: 13 }, (_, i) => (
                <i
                  key={i}
                  style={{ transform: "translateZ(" + (i - 6) + "px)" }}
                />
              ))}
              <div>
                <Crown fill="currentColor" size={34} />
                Орёл
              </div>
              <div>
                <Star size={34} fill="currentColor" />
                Решка
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
export function Burst({ win = false }: { win?: boolean }) {
  return (
    <span aria-hidden className={"burst " + (win ? "prize" : "")}>
      {Array.from({ length: 22 }, (_, j) => (
        <i
          key={j}
          style={{
            transform:
              "rotate(" +
              j * 137.5 +
              "deg) translateY(" +
              (win ? -115 : -55) * (1 + (j % 4) / 4) +
              "px)",
            background: ["#fff", "#ffca54", win ? "#40ebd3" : "#ff5136"][j % 3],
          }}
        />
      ))}
    </span>
  );
}

export function Gold() {
  return (
    <span className="goldShower" aria-hidden>
      {Array.from({ length: 20 }, (_, i) => (
        <i
          key={i}
          style={
            {
              "--dx": Math.cos(i * 2.4) * (110 + 7 * i) + "px",
              "--dy": Math.sin(i * 2.4) * (65 + 6 * i) - 36 + "px",
              animationDelay: (i % 5) * 0.045 + "s",
            } as React.CSSProperties
          }
        />
      ))}
    </span>
  );
}
