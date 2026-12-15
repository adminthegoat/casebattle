/* From Uiverse.io by AatreyuShau - https://uiverse.io/AatreyuShau/horrible-starfish-68
MIT License, Copyright (c) AatreyuShau (Rusty) */
export default function Water({ filters }: { filters: boolean }) {
  return (
    <span className="waterTab" aria-hidden="true">
      <span className="waterWave">
        <span className="waterLens" />
      </span>
      {filters && (
        <svg width="0" height="0" style={{ position: "absolute" }}>
          <defs>
            {[12.5, 17.5].map((scale, i) => (
              <filter
                key={i}
                id={i ? "astra-water-rotate" : "astra-still-water"}
              >
                <feTurbulence
                  result="turbulence"
                  seed="2"
                  numOctaves="2"
                  baseFrequency="0.0075 0.0075"
                  type="turbulence"
                />
                <feComponentTransfer>
                  <feFuncR type="table">
                    <animateTransform
                      repeatCount="indefinite"
                      dur="10s"
                      values="0.01;0.02;0.01"
                      attributeName="transform"
                      type="scale"
                    />
                  </feFuncR>
                </feComponentTransfer>
                <feDisplacementMap
                  yChannelSelector="G"
                  xChannelSelector="R"
                  scale={scale}
                  in2="turbulence"
                  in="SourceGraphic"
                />
              </filter>
            ))}
          </defs>
        </svg>
      )}
    </span>
  );
}
