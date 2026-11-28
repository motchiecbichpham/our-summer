#!/usr/bin/env python3
"""Builds the Life Science seed from the course files (docs/life-science/00N-*.md) and the covers (covers/*.svg).
Usage: python3 docs/life-science/sql/build_seed.py  ->  writes 040_life-science-courses.sql next to this file."""
import base64
import json
import re
from pathlib import Path

root = Path(__file__).resolve().parent.parent


def rows(table_text):
    out = []
    for line in table_text.strip().splitlines():
        cells = [c.strip() for c in line.strip().strip('|').split('|')]
        if set(''.join(cells)) <= set('-: '):
            continue
        out.append(cells)
    return out


def course(path):
    text = path.read_text()
    tables = re.findall(r'((?:^\|.*\|\n)+)', text, flags=re.M)
    fields = {r[0].strip('`'): r[1].strip('`') for r in rows(tables[0])[1:]}
    texts = {r[0]: {'en': r[1], 'fr': r[2], 'vi': r[3]} for r in rows(tables[1])[1:]}
    lessons = [{'en': r[1], 'fr': r[2], 'vi': r[3]} for r in rows(tables[2])[1:]]
    age, difficulty = [v.strip(' `') for v in fields['age_group` / `difficulty'].split('/')]
    return {
        'slug': fields['slug'], 'topic': fields['topic'], 'age_group': age, 'difficulty': int(difficulty),
        'minutes': int(fields['estimated_minutes']),
        'name': texts['Name'], 'short': texts['Short description'], 'alt': texts['Cover alt'], 'lessons': lessons,
    }


def q(s):
    return "'" + s.replace("'", "''") + "'"


values = []
for i, path in enumerate(sorted(root.glob('0*.md'))):
    c = course(path)
    translations = {lang: {'name': c['name'][lang], 'short_description': c['short'][lang], 'cover_image_alt': c['alt'][lang]} for lang in ('fr', 'vi')}
    lessons = [{'title': l['en'], 'translations': {lang: {'title': l[lang]} for lang in ('fr', 'vi')}} for l in c['lessons']]
    cover = base64.b64encode((root / 'covers' / f"{c['slug']}.svg").read_bytes()).decode()
    values.append(
        f"  ({q(c['slug'])}, {q(c['name']['en'])}, {q(c['short']['en'])}, {q(c['alt']['en'])}, {q(c['topic'])}, "
        f"{q(c['age_group'])}, {c['difficulty']}, {c['minutes']},\n   {q(json.dumps(lessons, ensure_ascii=False))}::jsonb,\n"
        f"   {q(json.dumps(translations, ensure_ascii=False))}::jsonb, 'published', 'image/svg+xml',\n"
        f"   decode({q(cover)}, 'base64'), timestamptz '2026-11-28 00:00:00+00' + interval '{i} minutes')")

sql = (
    "-- The 4 Life Science starter courses, built from docs/life-science/ by docs/life-science/sql/build_seed.py.\n"
    "-- Don't edit by hand: change the course files or covers and rebuild. Safe to run twice.\n"
    "insert into life_science_course (slug, name, short_description, cover_image_alt, topic, age_group, difficulty,\n"
    "  estimated_minutes, lessons, translations, status, cover_image_type, cover_image, created_at)\nvalues\n"
    + ',\n'.join(values) +
    "\non conflict (slug) do update set name = excluded.name, short_description = excluded.short_description,\n"
    "  cover_image_alt = excluded.cover_image_alt, topic = excluded.topic, age_group = excluded.age_group,\n"
    "  difficulty = excluded.difficulty, estimated_minutes = excluded.estimated_minutes, lessons = excluded.lessons,\n"
    "  translations = excluded.translations, cover_image_type = excluded.cover_image_type, cover_image = excluded.cover_image;\n"
)
(Path(__file__).parent / '040_life-science-courses.sql').write_text(sql)
print(f'{len(values)} courses')
