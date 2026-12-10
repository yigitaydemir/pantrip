import { CookingPot } from "lucide-react";

const photoTiles: Record<string, { sheet: "menu-a" | "menu-b"; position: string }> = {
  menemen: { sheet: "menu-a", position: "left top" },
  "chicken-saute": { sheet: "menu-a", position: "right top" },
  "stuffed-courgette": { sheet: "menu-a", position: "left bottom" },
  "spicy-lentil-soup": { sheet: "menu-a", position: "right bottom" },
  "potato-omelette": { sheet: "menu-b", position: "left top" },
  "pasta-with-yoghurt": { sheet: "menu-b", position: "right top" },
  "kofte-with-rice": { sheet: "menu-b", position: "left bottom" },
  "bean-stew": { sheet: "menu-b", position: "right bottom" },
};

const sizes = {
  small: "size-12 rounded-xl",
  thumb: "size-19 rounded-2xl",
  hero: "h-44 w-full rounded-3xl",
  feature: "h-full w-full",
};

export function DishImage({ dishId, size = "thumb" }: { dishId: string; size?: keyof typeof sizes }) {
  const photo = photoTiles[dishId];

  return (
    <span aria-hidden className={["relative grid shrink-0 place-items-center overflow-hidden bg-nutrition-50", sizes[size]].join(" ")}>
      {photo ? (
        <span
          className="absolute inset-x-0 top-1/2 aspect-square -translate-y-1/2 bg-no-repeat"
          style={{
            backgroundImage: "url(/dish-photos/" + photo.sheet + ".webp)",
            backgroundPosition: photo.position,
            backgroundSize: "200% 200%",
          }}
        />
      ) : (
        <CookingPot className="size-7 text-nutrition-800" />
      )}
    </span>
  );
}
