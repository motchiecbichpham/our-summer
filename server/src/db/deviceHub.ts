import { pool } from "../db.js";
import { type ContentLang } from "../types/caseStudy.js";
import {
  type HubCategory,
  type HubDeviceDetail,
  type HubModel,
  type HubShelf,
} from "../types/deviceHub.js";
import { translated } from "./caseStudies.js";

type DeviceRow = {
  category_slug: string;
  category_shelf: HubShelf;
  category_name: string;
  slug: string;
  name: string;
  role: string;
  modelled_on: string;
};

const deviceColumns =
  () => `c.slug as category_slug, c.shelf as category_shelf, ${translated("c", "$1", "name")} as category_name,
       d.slug, ${translated("d", "$1", "name")} as name, ${translated("d", "$1", "role")} as role,
       ${translated("d", "$1", "modelled_on")} as modelled_on`;

const toDevice = (row: DeviceRow) => ({
  slug: row.slug,
  name: row.name,
  role: row.role,
  modelledOn: row.modelled_on,
});

export async function listHubCategories(
  lang: ContentLang,
  shelf: HubShelf,
): Promise<HubCategory[]> {
  const result = await pool.query<DeviceRow>(
    `select ${deviceColumns()}
       from hub_device d
       join hub_category c on c.id = d.category_id
      where c.shelf = $2
      order by c.sort_order, c.id, d.sort_order, d.id`,
    [lang, shelf],
  );
  const categories: HubCategory[] = [];
  for (const row of result.rows) {
    let category = categories.at(-1);
    if (category?.slug !== row.category_slug) {
      category = {
        slug: row.category_slug,
        name: row.category_name,
        devices: [],
      };
      categories.push(category);
    }
    category.devices.push(toDevice(row));
  }
  return categories;
}

export async function getHubDevice(
  slug: string,
  lang: ContentLang,
): Promise<HubDeviceDetail | null> {
  const result = await pool.query<DeviceRow & { model: HubModel }>(
    `select ${deviceColumns()}, d.model
       from hub_device d
       join hub_category c on c.id = d.category_id
      where d.slug = $2`,
    [lang, slug],
  );
  const row = result.rows[0];
  if (!row) return null;
  return {
    ...toDevice(row),
    category: {
      slug: row.category_slug,
      name: row.category_name,
      shelf: row.category_shelf,
    },
    model: row.model,
  };
}
