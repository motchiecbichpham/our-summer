import { Router, type Request, type Response } from "express";
import { getHubDevice, listHubCategories } from "../db/deviceHub.js";
import { SLUG } from "./caseStudies.js";
import { LANG_ERROR, parseLang } from "./listFilters.js";
import { HUB_SHELVES, type HubShelf } from "../types/deviceHub.js";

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
