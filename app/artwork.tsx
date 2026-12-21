import { redesign } from "./strokes";

export function Artwork({ forms }: { forms: ReturnType<typeof redesign> }) {
  return (
    <>
      {forms.map(
        ({
          d,
          closed,
          ink,
          color,
          width,
          span,
          offset,
          index,
          paint,
          accent,
          open,
        }) => {
          const detail = open || span < 18;
          if (accent)
            return <path key={index} data-part={index} d={d} fill={color} />;
          const ribbon = !closed && !detail;
          return (
            <g
              data-part={index}
              key={index}
              stroke={detail ? (paint ?? ink) : ink}
              strokeWidth={width}
            >
              {offset > 0 && !detail && (
                <path
                  d={d}
                  transform={"translate(" + offset + " " + offset + ")"}
                  fill={closed ? ink : "none"}
                  strokeWidth={ribbon ? width + 5 : width}
                  opacity={offset === 4 ? 0.24 : 1}
                />
              )}
              <path
                d={d}
                fill={closed ? (detail ? (paint ?? ink) : color) : "none"}
                strokeWidth={ribbon ? width + 5 : width}
              />
              {ribbon && <path d={d} stroke={color} strokeWidth={width + 1} />}
            </g>
          );
        },
      )}
    </>
  );
}
