export type Wall = { colour: string; ink: "chalk" | "graphite" };

/** Museums paint their walls for the hang. Keyed by movement slug; ink is chosen for at least 4.5:1 contrast. */
const WALLS: Record<string, Wall> = {
  renaissance: { colour: "#6B2A2E", ink: "chalk" },
  baroque: { colour: "#3A1F26", ink: "chalk" },
  rococo: { colour: "#7C97A0", ink: "graphite" },
  impressionism: { colour: "#3F6A74", ink: "chalk" },
  "post-impressionism": { colour: "#1F3F66", ink: "chalk" },
  expressionism: { colour: "#8A3B1F", ink: "chalk" },
  cubism: { colour: "#6A6550", ink: "chalk" },
  surrealism: { colour: "#4B3A63", ink: "chalk" },
  "abstract-art": { colour: "#B5862B", ink: "graphite" },
  "contemporary-art": { colour: "#2A3036", ink: "chalk" },
  sculpture: { colour: "#57615C", ink: "chalk" },
  woodwork: { colour: "#5A3B27", ink: "chalk" },
  bronze: { colour: "#2F4A3C", ink: "chalk" },
};

export const HOUSE_WALL: Wall = { colour: "#17443D", ink: "chalk" };
export const wallFor = (movementSlug: string): Wall => WALLS[movementSlug] ?? HOUSE_WALL;
export const inkHex = (ink: Wall["ink"]) => (ink === "chalk" ? "#F7F9F8" : "#1B2226");
