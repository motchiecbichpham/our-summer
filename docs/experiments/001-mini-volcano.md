# Experiment 1: Mini volcano

Status: **approved 2026-11-22**. The VI text is the source the user gave. EN and FR are translations to review. To be seeded in `server/db/seeds/009_mini-volcano.sql` (see the [Chemistry Lab list spec](../specs/chemistry-lab-list.md)).

## The experiment

| Field | Value |
| ----- | ----- |
| `slug` | `mini-volcano` |
| `topic` | `acid_base` |
| `age_group` / `difficulty` | `primary` / 1 |
| `estimated_minutes` | 15 |
| cover image | `experiment_image`, seeded by `server/db/seeds/011_mini-volcano-images.sql` |

| Field | EN | FR | VI |
| ----- | -- | -- | -- |
| `name` | Mini volcano | Mini volcan | Núi lửa mini |
| `short_description` | Mix baking soda and vinegar in a bottle and watch coloured foam "lava" pour out. | Mélange du bicarbonate et du vinaigre dans une bouteille et regarde la « lave » de mousse colorée déborder. | Trộn baking soda với giấm trong chai và xem bọt "dung nham" đầy màu sắc trào ra. |
| `phenomenon` | The foam "lava" rises and pours out. The vinegar reacts with the baking soda and makes carbon dioxide (CO2) gas, which forms bubbles. The dish soap traps the gas in lots of foam, so it rises and overflows like a volcano. | La « lave » de mousse monte et déborde. Le vinaigre réagit avec le bicarbonate et produit du dioxyde de carbone (CO2), un gaz qui forme des bulles. Le liquide vaisselle retient le gaz dans beaucoup de mousse, qui monte et déborde comme un volcan. | Bọt "dung nham" sẽ trào lên. Khí CO2 tạo bọt, còn nước rửa chén giúp bọt nổi nhiều và trông giống núi lửa. |
| `cover_image_alt` | A bottle overflowing with coloured foam on a tray | Une bouteille qui déborde de mousse colorée sur un plateau | Chai trào bọt màu trên một chiếc khay |

## Materials (in order)

| Position | `slug` | `kind` | Name EN / FR / VI | Amount EN / FR / VI |
| -------- | ------ | ------ | ----------------- | ------------------- |
| 0 | `bottle-or-cup` | equipment | Bottle or cup / Bouteille ou verre / Chai/cốc | – |
| 1 | `baking-soda` | ingredient | Baking soda / Bicarbonate de soude / Baking soda | 2–3 tablespoons / 2 à 3 cuillères à soupe / 2–3 thìa |
| 2 | `food-colouring` | ingredient | Food colouring / Colorant alimentaire / Phẩm màu thực phẩm | A few drops / Quelques gouttes / Vài giọt |
| 3 | `dish-soap` | ingredient | Dish soap / Liquide vaisselle / Nước rửa chén | A little / Un peu / Một chút |
| 4 | `vinegar` | ingredient | Vinegar / Vinaigre / Giấm | – |

## Steps

| # | EN | FR | VI |
| - | -- | -- | -- |
| 1 | Put 2–3 tablespoons of baking soda in the bottle. | Mets 2 à 3 cuillères à soupe de bicarbonate dans la bouteille. | Cho 2–3 thìa baking soda vào chai. |
| 2 | Add a few drops of food colouring and a little dish soap. | Ajoute quelques gouttes de colorant et un peu de liquide vaisselle. | Thêm vài giọt phẩm màu và một chút nước rửa chén. |
| 3 | Slowly pour in the vinegar. | Verse doucement le vinaigre. | Đổ giấm vào từ từ. |

## Safety

`needs_adult = false`. Seeded by `server/db/seeds/010_mini-volcano-safety.sql`. **Proposed text, to review** (the VI source didn't include safety).

| # | EN | FR | VI |
| - | -- | -- | -- |
| 1 | Do it on a tray or in the sink: the foam spills over. | Fais-le sur un plateau ou dans l'évier : la mousse déborde. | Làm trên khay hoặc trong bồn rửa: bọt sẽ trào ra ngoài. |
| 2 | Keep the vinegar away from your eyes. If it splashes, rinse with water. | Garde le vinaigre loin de tes yeux. S'il éclabousse, rince à l'eau. | Giữ giấm xa mắt. Nếu bị bắn vào, rửa ngay bằng nước. |
| 3 | Don't drink or taste the mixture. | Ne bois pas et ne goûte pas le mélange. | Không uống hay nếm hỗn hợp. |
| 4 | Food colouring can stain: wear old clothes. | Le colorant peut tacher : mets de vieux vêtements. | Phẩm màu có thể làm bẩn: mặc quần áo cũ. |

## Notes

- The foam rising (the VI step 4) is the result, not an action, so it opens `phenomenon` and the experiment has 3 steps.
- Safety notes are listed above, from the [experiment detail spec](../specs/experiment-detail.md).
