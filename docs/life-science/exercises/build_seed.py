#!/usr/bin/env python3
"""Builds server/db/seeds/044_life-science-exercises.sql from the exercise texts (exercises-*.json), the book credits
(credits.json), the questions (questions.py) and the covers (covers.py). The covers go straight into the seed: no image file is kept.
Usage: python3 docs/life-science/exercises/build_seed.py [--preview page.html]   (the preview shows every cover)"""
import base64
import json
import sys
from pathlib import Path

from covers import COVERS
from questions import QUESTIONS, problems

here = Path(__file__).resolve().parent
SEED = here.parents[2] / 'server' / 'db' / 'seeds' / '044_life-science-exercises.sql'
COLUMNS = ('slug', 'position', 'name', 'task', 'answer', 'cover_image_alt', 'topic', 'age_range', 'difficulty', 'kind',
           'duration_minutes', 'credit', 'questions', 'translations', 'status', 'cover_image_type', 'cover_image')
LICENCES = {'CC BY 4.0': 'https://creativecommons.org/licenses/by/4.0/', 'CC BY-SA 4.0': 'https://creativecommons.org/licenses/by-sa/4.0/'}


def q(text):
    return "'" + text.replace("'", "''") + "'"


def texts(t):
    return {'name': t['name'], 'task': t['task'], 'answer': t['answer'], 'cover_image_alt': t['alt']}


def row(e, credits):
    book = credits[e['credit']]
    credit = {**book, 'licenceUrl': LICENCES[book['licence']], 'adapted': e.get('adapted', False)}
    en = texts(e['en'])
    jsonb = lambda value: q(json.dumps(value, ensure_ascii=False)) + '::jsonb'  # noqa: E731
    cover = base64.b64encode(COVERS[e['slug']].encode()).decode()
    return '  (' + ', '.join([
        q(e['slug']), str(e['n']), q(en['name']), q(en['task']), q(en['answer']), q(en['cover_image_alt']), q(e['topic']), q(e['age']),
        str(e['difficulty']), q(e['kind']), str(e.get('minutes', 'null')), jsonb(credit),
        '\n   ' + jsonb(QUESTIONS[e['slug']]),
        '\n   ' + jsonb({lang: texts(e[lang]) for lang in ('fr', 'vi')}), "'published'", "'image/svg+xml'",
        f"\n   decode({q(cover)}, 'base64')"]) + ')'


def main():
    exercises = [e for name in sorted(here.glob('exercises-*.json')) for e in json.loads(name.read_text())]
    exercises = sorted(exercises, key=lambda e: e['n'])
    missing = {e['slug'] for e in exercises} ^ set(COVERS)
    if missing:
        sys.exit(f'exercise without a cover, or cover without an exercise: {sorted(missing)}')
    if {e['slug'] for e in exercises} != set(QUESTIONS):
        sys.exit(f"exercise without questions, or questions without an exercise: {sorted({e['slug'] for e in exercises} ^ set(QUESTIONS))}")
    wrong = [(slug, p) for slug, questions in QUESTIONS.items() for question in questions for p in problems(question)]
    if wrong:
        sys.exit(f'bad questions: {wrong}')
    credits = json.loads((here / 'credits.json').read_text())
    SEED.write_text(
        '-- The 50 Life Science exercises, built by docs/life-science/exercises/build_seed.py.\n'
        "-- Don't edit by hand: change the texts or covers there and rebuild. Safe to run twice.\n"
        f"insert into life_science_exercise ({', '.join(COLUMNS)})\nvalues\n" + ',\n'.join(row(e, credits) for e in exercises)
        + '\non conflict (slug) do update set ' + ',\n  '.join(f'{c} = excluded.{c}' for c in COLUMNS if c != 'slug') + ';\n')
    print(f'{len(exercises)} exercises, {SEED.stat().st_size // 1024} KB')
    if '--preview' in sys.argv:
        cells = ''.join(f'<figure><img src="data:image/svg+xml;base64,{base64.b64encode(COVERS[e["slug"]].encode()).decode()}"><figcaption>{e["n"]}. {e["en"]["name"]}</figcaption></figure>' for e in exercises)
        Path(sys.argv[sys.argv.index('--preview') + 1]).write_text(
            '<meta charset="utf-8"><style>body{margin:8px;display:grid;grid-template-columns:repeat(4,1fr);gap:8px;font:600 14px system-ui}figure{margin:0}img{width:100%;display:block}</style>' + cells)


if __name__ == '__main__':
    main()
