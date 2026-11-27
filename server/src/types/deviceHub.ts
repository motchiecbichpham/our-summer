export type HubFace = "front" | "back" | "right" | "left" | "top" | "bottom";

export type HubDecal = {
  face: HubFace;
  color?: string;
  depth?: number;
  line?: boolean;
} & (
  | { rect: [x: number, y: number, w: number, h: number] }
  | { disc: [x: number, y: number, dia: number] }
  | {
      label: [x: number, y: number, w: number, h: number];
      text: string;
      size?: number;
      weight?: number;
    }
);

export type HubModelPart = {
  id?: string;
  color: string;
  line?: boolean;
  rotate?: [x: number, y: number, z: number];
} & (
  | {
      box: [
        cx: number,
        cy: number,
        cz: number,
        w: number,
        h: number,
        d: number,
      ];
      decals?: HubDecal[];
    }
  | {
      cyl: {
        at: [x: number, y: number, z: number];
        dia: number;
        len: number;
        axis?: "x" | "y" | "z";
        seg?: number;
      };
    }
);

/** A marker on a model (spec y is down): OPENING is where a container's mouth or a surface's top is. */
export type HubMarker = { name: string; at: [number, number, number]; dir: string | [number, number, number] };

export type HubModel = { parts: HubModelPart[]; markers?: HubMarker[] };

/** `toy` holds the achievement badges: the API serves it, the Device Hub page shows no tab for it. */
export const HUB_SHELVES = ["iot", "lab", "toy"] as const;
export type HubShelf = (typeof HUB_SHELVES)[number];

export type HubDevice = {
  slug: string;
  name: string;
  role: string;
  modelledOn: string;
  /** Front-right SVG of the object, drawn from its model. */
  imageUrl: string;
};

export type HubCategory = {
  slug: string;
  name: string;
  devices: HubDevice[];
};

export type HubDeviceDetail = HubDevice & {
  category: { slug: string; name: string; shelf: HubShelf };
  model: HubModel;
};
