# Thirty chemistry experiments by age level

Status: **published 2027-01-02**. Ten for each age level, next to the 4 first ones (`001` to `004`). The texts are the source in `docs/experiments/build/`; the seeds are built from them. **FR, VI and the safety notes to review by a person.**

```bash
python3 docs/experiments/build/build_seed.py [--preview covers.html]   # never edit the 047 to 049 seeds by hand
```

| File | Holds |
| ---- | ----- |
| `build/primary.py`, `secondary.py`, `high_school.py` | Each experiment: texts, materials, steps, safety, lab and learning content, in EN, FR and VI |
| `build/materials.py` | The 36 new materials and what each is on the bench |
| `build/covers.py` | The 30 covers (SVG) |
| `docs/3d-objects/<slug>.mjs` | The 25 new 3D objects, seeded by `014_hub-<slug>.sql`; two new lab-shelf categories in `013_lab-shelf-foods-metals.sql` |

`content.integration.test.ts` plays every lab: following the goal finishes it, and every What if ends the way its answer says.

## Primary

| # | Experiment | `slug` | Topic | Difficulty | Minutes | Adult | Virtual lab |
| - | ---------- | ------ | ----- | ---------- | ------- | ----- | ----------- |
| 1 | Floating egg / Trứng nổi trong nước muối | `floating-egg` | `mixtures` | 1 | 15 | no | yes |
| 2 | Runaway pepper / Hạt tiêu chạy trốn | `pepper-runaway` | `mixtures` | 1 | 10 | no | yes |
| 3 | Oobleck: liquid or solid? / Oobleck: lỏng hay rắn? | `oobleck` | `mixtures` | 1 | 15 | no | yes |
| 4 | Dancing raisins / Nho khô nhảy múa | `dancing-raisins` | `gases` | 1 | 10 | no | yes |
| 5 | The balloon that blows itself up / Bóng bay tự phồng | `balloon-blow-up` | `gases` | 1 | 15 | no | yes |
| 6 | Homemade lava lamp / Đèn lava tự làm | `lava-lamp` | `mixtures` | 2 | 20 | no | yes |
| 7 | Liquid tower / Tháp chất lỏng | `liquid-tower` | `mixtures` | 2 | 20 | no | yes |
| 8 | Fizzing chalk / Viên phấn sủi bọt | `fizzing-chalk` | `acid_base` | 1 | 15 | no | yes |
| 9 | The bouncy egg / Trứng cao su | `rubber-egg` | `acid_base` | 2 | 20 | yes | yes |
| 10 | Sleeping powders / Hai loại bột ngủ quên | `sleepy-powders` | `acid_base` | 1 | 10 | no | yes |

## Secondary

| # | Experiment | `slug` | Topic | Difficulty | Minutes | Adult | Virtual lab |
| - | ---------- | ------ | ----- | ---------- | ------- | ----- | ----------- |
| 11 | Plastic from milk / Nhựa từ sữa | `milk-plastic` | `mixtures` | 2 | 30 | yes | yes |
| 12 | Crystal needles overnight / Vườn tinh thể muối Epsom | `epsom-crystals` | `crystals` | 2 | 20 | yes | yes |
| 13 | Rock candy / Kẹo pha lê đường | `rock-candy` | `crystals` | 2 | 30 | yes | yes |
| 14 | What does yeast eat? / Men ăn gì? | `hungry-yeast` | `gases` | 2 | 40 | no | yes |
| 15 | Secret message in turmeric / Thư bí mật bằng nghệ | `turmeric-message` | `colour_change` | 1 | 25 | no | yes |
| 16 | Invisible lemon ink / Mực vô hình nước chanh | `lemon-ink` | `colour_change` | 2 | 25 | yes | no |
| 17 | The secret colours of black / Màu bí mật trong mực đen | `marker-colours` | `mixtures` | 1 | 20 | no | yes |
| 18 | Shiny copper again / Dây đồng sáng lại | `shiny-copper` | `redox` | 2 | 15 | no | yes |
| 19 | The reaction that gets cold / Phản ứng làm lạnh | `cold-reaction` | `gases` | 2 | 15 | no | yes |
| 20 | Colder than ice / Lạnh hơn cả đá | `salt-and-ice` | `mixtures` | 2 | 20 | yes | yes |

## High school

| # | Experiment | `slug` | Topic | Difficulty | Minutes | Adult | Virtual lab |
| - | ---------- | ------ | ----- | ---------- | ------- | ----- | ----------- |
| 21 | How much vitamin C? / Đo vitamin C trong nước chanh | `vitamin-c-titration` | `colour_change` | 3 | 40 | yes | yes |
| 22 | How acid is your vinegar? / Giấm chua đến mức nào? | `vinegar-titration` | `acid_base` | 3 | 35 | no | yes |
| 23 | Catalyst race / Chất xúc tác và nồng độ | `catalyst-race` | `gases` | 2 | 25 | yes | yes |
| 24 | Whole or crushed? / Phấn nguyên và phấn vụn | `surface-area` | `acid_base` | 2 | 25 | yes | yes |
| 25 | Lemon battery / Pin chanh | `lemon-battery` | `redox` | 2 | 30 | no | no |
| 26 | When does iron rust? / Sắt gỉ khi nào? | `when-iron-rusts` | `redox` | 2 | 20 | no | yes |
| 27 | Splitting water / Điện phân nước | `splitting-water` | `redox` | 3 | 25 | yes | yes |
| 28 | The egg that swells and shrinks / Trứng thẩm thấu | `egg-osmosis` | `mixtures` | 2 | 30 | yes | yes |
| 29 | The solution that resists / Dung dịch đệm | `buffer-challenge` | `acid_base` | 3 | 35 | no | yes |
| 30 | Iodine clock / Đồng hồ iot | `iodine-clock` | `colour_change` | 3 | 40 | yes | yes |

## Without a virtual lab

- **Invisible lemon ink:** The message only appears with heat, and the virtual lab never offers heating.
- **Lemon battery:** The virtual lab can only put things down, add and stir: it has no wires or meter.

Home never suggests them, because they can't be finished in the app.

## Safety choices

- No borax, bleach, dry ice or sodium hydroxide.
- **Splitting water** uses baking soda, never table salt, which would make chlorine.
- **Chalk** must be calcium carbonate: many blackboard chalks are gypsum and hardly fizz.
- Strong heat (boiling syrup, the iron, hot milk) is for an adult only.
