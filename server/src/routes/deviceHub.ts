import { Router, type Request, type Response } from "express";
import { getHubDevice, listHubCategories } from "../db/deviceHub.js";
import { getHubImage } from "../db/images.js";
import { LANG_ERROR, parseLang, SLUG } from "./shared/params.js";
import { sendImage } from "./shared/sendImage.js";
import { HUB_SHELVES, type HubShelf } from "../types/deviceHub.js";
import { MATERIAL_VIEWS, type MaterialView } from "../types/experiment.js";

const SHELF_ERROR = `shelf must be one of ${HUB_SHELVES.join(", ")}`;

function parseShelf(value: unknown): HubShelf | null {
  if (value === undefined) return "iot";
  return typeof value === "string" &&
    (HUB_SHELVES as readonly string[]).includes(value)
    ? (value as HubShelf)
    : null;
}

export const deviceHubRouter = Router();

deviceHubRouter.get("/", async (req: Request, res: Response) => {
  const lang = parseLang(req.query.lang);
  if (lang === null) {
    res.status(400).json({ error: LANG_ERROR });
    return;
  }
  const shelf = parseShelf(req.query.shelf);
  if (shelf === null) {
    res.status(400).json({ error: SHELF_ERROR });
    return;
  }

  try {
    res.json({ categories: await listHubCategories(lang, shelf) });
  } catch (err) {
    console.error("GET /api/device-hub failed", err);
    res.status(500).json({ error: "Could not load the device hub" });
  }
});

deviceHubRouter.get("/:slug", async (req: Request, res: Response) => {
  const lang = parseLang(req.query.lang);
  if (lang === null) {
    res.status(400).json({ error: LANG_ERROR });
    return;
  }
  const slug = String(req.params.slug);
  if (!SLUG.test(slug)) {
    res.status(404).json({ error: "Device not found" });
    return;
  }

  try {
    const device = await getHubDevice(slug, lang);
    if (!device) {
      res.status(404).json({ error: "Device not found" });
      return;
    }
    res.json(device);
  } catch (err) {
    console.error(`GET /api/device-hub/${slug} failed`, err);
    res.status(500).json({ error: "Could not load the device" });
  }
});

const isView = (value: string): value is MaterialView =>
  (MATERIAL_VIEWS as readonly string[]).includes(value);

deviceHubRouter.get("/:slug/images/:view", async (req: Request, res: Response) => {
  const slug = String(req.params.slug);
  const view = String(req.params.view);
  if (!SLUG.test(slug) || !isView(view)) {
    res.status(404).json({ error: "Image not found" });
    return;
  }

  try {
    const image = await getHubImage(slug, view);
    if (!image) {
      res.status(404).json({ error: "Image not found" });
      return;
    }
    sendImage(req, res, image);
  } catch (err) {
    console.error(`GET /api/device-hub/${slug}/images/${view} failed`, err);
    res.status(500).json({ error: "Could not load the image" });
  }
});
