#!/usr/bin/env python3
"""Builds the seeds of the 30 chemistry experiments from the texts (primary.py, secondary.py, high_school.py), the materials
(materials.py) and the covers (covers.py): server/db/seeds/047_experiment-materials.sql and 047 to 049_experiments-<age>.sql.
Usage: python3 docs/experiments/build/build_seed.py [--preview page.html]   (the preview shows every cover)"""
import base64
import hashlib
import json
import re
import sys
import unicodedata
from pathlib import Path

import high_school
import primary
import secondary
from common import ITEMS, SAFETY
from covers import COVERS
from materials import MATERIALS

SEEDS = Path(__file__).resolve().parents[3] / 'server' / 'db' / 'seeds'
GROUPS = {'primary': primary.EXPERIMENTS, 'secondary': secondary.EXPERIMENTS, 'high_school': high_school.EXPERIMENTS}
# The materials the earlier seeds already have: their unit decides whether a tablespoon goes on the shelf.
EARLIER_POWDERS = {'baking-soda', 'dry-yeast', 'salt'}
LIMITS = {'name': 80, 'short_description': 240, 'phenomenon': 500, 'amount': 60, 'step': 300, 'safety': 200,
          'question': 160, 'text': 80, 'label': 80, 'why': 300, 'description': 200}
CONTAINERS = {'bottle-or-cup', 'shallow-plate', 'white-paper', 'coffee-filter'}
COLUMNS = ('slug', 'name', 'short_description', 'phenomenon', 'cover_image_alt', 'topic', 'age_group', 'difficulty', 'estimated_minutes',
           'status', 'needs_adult', 'translations', 'materials', 'steps', 'safety', 'practice', 'learning', 'cover_image_type', 'cover_image')


def q(value):
    return "'" + value.replace("'", "''") + "'"


def jsonb(value):
    return 'null' if value is None else q(json.dumps(value, ensure_ascii=False)) + '::jsonb'


def say(**fields):
    """Fields given as (en, fr, vi) tuples → the English fields plus their translations."""
    for name, value in fields.items():
        limit = LIMITS.get(name)
        if len(value) != 3 or not all(value):
            raise ValueError(f'{name} needs 3 languages: {value}')
        for v in value:
            if limit and len(v) > limit:
                raise ValueError(f'{name} is {len(v)} characters, more than {limit}: {v}')
    return {**{k: v[0] for k, v in fields.items()},
            'translations': {lang: {k: v[i] for k, v in fields.items()} for i, lang in ((1, 'fr'), (2, 'vi'))}}


def listed(kind, value):
    """One step or safety note: {text, translations}, checked against its own limit."""
    if any(len(v) > LIMITS[kind] for v in value):
        raise ValueError(f'{kind} too long: {value}')
    return {'text': value[0], 'translations': {'fr': {'text': value[1]}, 'vi': {'text': value[2]}}}


def slugify(value, words=4):
    plain = unicodedata.normalize('NFKD', value).encode('ascii', 'ignore').decode().lower()
    return '-'.join(re.findall(r'[a-z0-9]+', plain)[:words]) or 'answer'


def options(key, answers):
    """The answers, the right one first in the source, in an order fixed by the question's key."""
    used, out = set(), []
    for i, answer in enumerate(answers):
        words = 4
        while (name := slugify(answer[0], words)) in used:
            words += 1
            if words > 20:
                raise ValueError(f'two identical answers: {answers}')
        used.add(name)
        out.append({'id': name, **say(text=answer), 'correct': i == 0})
    return sorted(out, key=lambda o: hashlib.sha256(f'{key}/{o["id"]}'.encode()).hexdigest())


def token(colour):
    return None if colour in (None, '-') else f'--color-3d-{colour}'


def change_texts(what):
    """The label and question of a What if, from its change ('-x' or 'x>y')."""
    if what.startswith('-'):
        en, fr, _, vi = ITEMS[what[1:]]
        label = (f"What if there's no {en}?", f'Et sans {fr} ?', f'Nếu không có {vi} thì sao?')
        question = (f'Without {en}, what will you see?', f'Sans {fr}, que vas-tu voir ?', f'Không có {vi}, em sẽ thấy gì?')
        return f'no-{what[1:]}', label, question
    a, b = what.split('>')
    (en1, fr1, _, vi1), (en2, _, fr2, vi2) = ITEMS[a], ITEMS[b]
    of = f"d'{fr1}" if fr1[0] in 'aeiouhéœ' else f'de {fr1}'
    label = (f'What if you use {en2} instead of {en1}?', f'Et si tu mets {fr2} au lieu {of} ?', f'Nếu dùng {vi2} thay cho {vi1} thì sao?')
    question = (f'With {en2} instead of {en1}, what will you see?', f'Avec {fr2} à la place, que vas-tu voir ?', f'Dùng {vi2} thay cho {vi1}, em sẽ thấy gì?')
    return f'{b}-for-{a}', label, question


def practice(e):
    lab = e['lab']
    container = lab.get('box', 'bottle-or-cup')
    goal, subjects, placed = [], [], False
    for row in lab['goal']:
        row, _, instance = row.replace(' @', '@').partition('@')
        step, what, *units = row.split()
        if not placed:
            if lab.get('tray'):
                goal.append({'step': int(step), 'action': 'place', 'subject': 'tray', 'target': None})
            goal.append({'step': int(step), 'action': 'place', 'subject': container, 'target': 'tray' if lab.get('tray') else None})
            placed = True
        if what == 'stir':
            goal.append({'step': int(step), 'action': 'stir', 'subject': None, 'target': container})
            continue
        low, high = map(int, units[0].split('-'))
        goal.append({'step': int(step), 'action': 'add', 'subject': what, 'target': container,
                     **({'instance': int(instance)} if instance else {}), 'min_units': low, 'max_units': high})
        if what not in subjects:
            subjects.append(what)
    reactions, extra = [], list(lab.get('extra', []))
    for spec in lab['reactions']:
        head, inputs = spec.split(': ')
        effect, colour = head.split()
        pairs = [i.split() for i in inputs.split(', ')]
        reactions.append({'effect': effect.lstrip('*'), 'is_goal': effect.startswith('*'), 'colour_token': token(colour),
                          'inputs': [{'material': m, 'min_units': int(n)} for m, n in pairs]})
        extra += [m for m, _ in pairs if m not in subjects]
    extra += [w[0].split('>')[1] for w in e['what_ifs'] if '>' in w[0]]
    extra = [m for m in dict.fromkeys(extra) if m not in subjects]
    shelf = subjects + extra
    powder = any(m in EARLIER_POWDERS or (m in MATERIALS and MATERIALS[m][2] and MATERIALS[m][2][1].get('measure')) for m in shelf)
    tools = list(lab.get('tools', []))
    stirs = any(g['action'] == 'stir' for g in goal)
    if (powder or (stirs and not tools)) and 'tablespoon' not in tools:
        tools.append('tablespoon')
    items = [{'material': m, 'needed': True, 'quantity': 1} for m in subjects]
    items += [{'material': m, 'needed': False, 'quantity': 1} for m in extra]
    items += [{'material': m, 'needed': True, 'quantity': 1} for m in tools + (['tray'] if lab.get('tray') else [])]
    cups = max([lab.get('cups', 1)] + [g.get('instance') or 1 for g in goal])
    items.append({'material': container, 'needed': True, 'quantity': cups})
    return {'items': items, 'start': [], 'goal': goal, 'reactions': reactions}, container


def learning(e, container):
    question, *answers = e['guess']
    what_ifs = []
    for what, effect, why, *rest in e['what_ifs']:
        instance = rest.pop() if isinstance(rest[-1], int) else None
        name, label, ask = change_texts(what)
        kind, _, colour = effect.partition(' ')
        a, _, b = what.partition('>')
        if kind != 'none' and not colour:  # the colour of the reaction that plays is part of the answer
            colour = next((h.split()[1] for h in (r.split(': ')[0].lstrip('*') for r in e['lab']['reactions']) if h.split()[0] == kind), '-')
        what_ifs.append({'id': name, **say(label=label, question=ask, why=why), 'remove': [what[1:]] if what[0] == '-' else [],
                         'swap': [{'from': a, 'to': b}] if b else [], 'watch': {'item': container, 'instance': instance},
                         'answer': {'effect': kind, 'colour_token': token(colour or None)}, 'options': options(f'{e["slug"]}/{name}', rest)})
    recall = [{'id': slugify(r[0][0], 6), **say(question=r[0], why=r[1]), 'options': options(f'{e["slug"]}/{r[0][0]}', r[2:])} for r in e['recall']]
    return {'prediction': {'id': 'guess', **say(question=question), 'options': options(f'{e["slug"]}/guess', answers)}, 'what_ifs': what_ifs, 'recall': recall}


def row(e, age):
    texts = say(name=e['name'], short_description=e['short'], phenomenon=e['why'], cover_image_alt=e['alt'])
    lab, lessons = {'items': [], 'start': [], 'goal': [], 'reactions': []}, None
    if 'lab' in e:
        lab, container = practice(e)
        lessons = learning(e, container)
    elif 'no_lab' not in e:
        raise ValueError(f'{e["slug"]} has no lab and no reason why')
    safety = [listed('safety', SAFETY[s] if isinstance(s, str) else s) for s in e['safety']]
    materials = [{'material': m, **say(amount=a)} for m, a in e['materials']]
    cover = base64.b64encode(COVERS[e['slug']].encode()).decode()
    return '(' + ', '.join([
        q(e['slug']), q(texts['name']), q(texts['short_description']), q(texts['phenomenon']), q(texts['cover_image_alt']),
        q(e['topic']), q(age), str(e['level']), str(e['minutes']), "'published'", 'true' if e.get('adult') else 'false',
        '\n  ' + jsonb(texts['translations']), '\n  ' + jsonb(materials), '\n  ' + jsonb([listed('step', s) for s in e['steps']]),
        '\n  ' + jsonb(safety), '\n  ' + jsonb(lab), '\n  ' + jsonb(lessons), "'image/svg+xml'", f"\n  decode({q(cover)}, 'base64')"]) + ')'


def material_row(slug, entry):
    names, kind, lab = entry
    about = None
    if lab:
        roles, props, description = lab
        about = {'roles': roles, 'hub_device': slug, **props, **say(description=description)}
    return f'  ({q(slug)}, {q(names[0])}, {q(kind)}, {jsonb({"fr": {"name": names[1]}, "vi": {"name": names[2]}})}, {jsonb(about) if about else "null::jsonb"})'


HEADER = "-- Built by docs/experiments/build/build_seed.py. Don't edit by hand: change the texts there and rebuild. Safe to run twice.\n"


def main():
    everything = [e for group in GROUPS.values() for e in group]
    slugs = [e['slug'] for e in everything]
    if len(set(slugs)) != len(slugs) or set(slugs) != set(COVERS):
        sys.exit(f'an experiment repeated, without a cover, or a cover without one: {sorted(set(slugs) ^ set(COVERS))}')
    (SEEDS / '047_experiment-materials.sql').write_text(
        '-- The materials the 30 chemistry experiments add, and what each is on the lab bench.\n' + HEADER
        + 'insert into material (slug, name, kind, translations, lab) values\n' + ',\n'.join(material_row(s, m) for s, m in MATERIALS.items())
        + '\non conflict (slug) do update set name = excluded.name, kind = excluded.kind, translations = excluded.translations, lab = excluded.lab;\n')
    for number, (age, group) in enumerate(GROUPS.items(), 47):  # the list shows experiments in seed order: youngest first
        name = age.replace('_', '-')
        rows = ''.join(
            f'-- {e["name"][0]}' + (f'. No virtual lab: {e["no_lab"]}' if 'no_lab' in e else '') + '\n'
            f'insert into experiment ({", ".join(COLUMNS)}) values\n{row(e, age)}\non conflict (slug) do update set '
            + ', '.join(f'{c} = excluded.{c}' for c in COLUMNS if c != 'slug') + ';\n\n' for e in group)
        (SEEDS / f'0{number}_experiments-{name}.sql').write_text(f'-- The 10 {name} chemistry experiments (docs/experiments/005-thirty-experiments.md).\n' + HEADER + '\n' + rows.rstrip() + '\n')
    print(f'{len(everything)} experiments, {len(MATERIALS)} materials')
    if '--preview' in sys.argv:
        cells = ''.join(f'<figure><img src="data:image/svg+xml;base64,{base64.b64encode(COVERS[s].encode()).decode()}"><figcaption>{s}</figcaption></figure>' for s in slugs)
        Path(sys.argv[sys.argv.index('--preview') + 1]).write_text('<meta charset="utf-8"><style>body{margin:6px;display:grid;grid-template-columns:repeat(4,1fr);gap:6px;font:600 13px system-ui}figure{margin:0}img{width:100%;display:block}</style>' + cells)


if __name__ == '__main__':
    main()
