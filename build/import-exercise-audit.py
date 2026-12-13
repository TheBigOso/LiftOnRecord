"""Import the master audit into the original modules. Requires openpyxl."""
import json
import xml.etree.ElementTree as ET
from pathlib import Path
from zipfile import ZipFile

import openpyxl

root = Path(__file__).resolve().parents[1]
source = root / 'docs/research/exercise-master-audit.xlsx'
book = openpyxl.load_workbook(source, read_only=True, data_only=True)
folder = root / 'src/exercises'


def rows(name, start):
    # Streaming mode omits hyperlink targets. Resolve each relationship by cell.
    sheet = book[name]
    path = sheet._worksheet_path
    with ZipFile(source) as archive:
        rels = path.replace('worksheets/', 'worksheets/_rels/') + '.rels'
        targets = {r.get('Id'): r.get('Target') for r in ET.fromstring(archive.read(rels))} if rels in archive.namelist() else {}
        links = {c.get('ref'): targets[c.get('{http://schemas.openxmlformats.org/officeDocument/2006/relationships}id')]
                 for c in ET.fromstring(archive.read(path)).findall('.//{*}hyperlink')}
    for i, row in enumerate(sheet.iter_rows(min_row=start, values_only=True), start):
        yield row, {col: links.get(col + str(i)) for col in 'DGLRS'}


def categories(value):
    return [s.strip() for s in (value or '').split(',') if s.strip()]


data = {}
for r, urls in rows('Catalog', 7):
    key = r[1]
    if key in data:
        raise ValueError(key)
    data[key] = dict(
        primaryCategory=r[23], additionalCategories=categories(r[24]),
        studies=[], videos=[],
        guides=[dict(label=r[j], url=urls[col]) for j, col in [(11,'L'),(17,'R'),(18,'S')] if urls[col]],
        review=dict(proposedName=r[3], animationStatus=r[12], animationIssues=r[13],
                    proposedCorrection=r[14], duplicates=r[19], status=r[20],
                    notes=r[21], independentReview=r[22]))
if set(data) != {p.stem for p in folder.glob('*.json')}:
    raise ValueError('Catalog and module IDs differ')

for r, urls in rows('Studies', 7):
    if str(r[8]) not in urls['G'].split('/') or r[10] not in range(1, 6):
        raise ValueError(r)
    data[r[9]]['studies'].append(dict(slot=r[3], pmid=str(r[8]), url=urls['G'], title=r[6],
        journal=r[7], fitOutOf5=r[10], status=r[11], rationale=r[12], reviewer=r[13], textCheck=r[4]))

titles = {}
by_url = {}
for r, urls in rows('Videos', 7):
    titles[r[9], urls['G']] = dict(title=r[6], channel=r[7], titleCheck=r[4])
    by_url[urls['G']] = dict(title=r[6], channel=r[7])
for r, urls in rows('New videos', 7):
    titles.setdefault((r[6], urls['D']), dict(title=r[3], channel=r[4], selection=r[5]))
for r, urls in rows('Video categories', 5):
    key = r[6]
    if key.startswith('ADD-'):
        continue  # Proposed exercises have no production module.
    url = urls['D']
    if not url or (r[7] and (key, url) not in titles):
        raise ValueError((key, url))
    # A clip can be reused. Only its title and channel transfer across exercises.
    details = titles.get((key, url)) or by_url[url]
    data[key]['videos'].append(dict(url=url, source=r[4], originalSlot=r[7], catalogSlot=r[8],
        primaryCategory=r[1], additionalCategories=categories(r[2]), tagStatus=r[9],
        playbackVerdict=r[10], demoTime=r[11], playbackNotes=r[12], fitOutOf5=r[13],
        replacementUrl=r[14], replacementFitOutOf5=r[15], visibility=r[16], **details))

for r, _ in rows('Name findings', 7):
    for key in r[3].split(' | '):
        data[key]['review'].setdefault('nameFindings', []).append(dict(
            type=r[2], ids=r[3].split(' | '), confidence=r[5], proposedName=r[6], reason=r[7]))
for r, _ in rows('Shortlist', 7):
    data[r[9]]['review']['shortlistReason'] = r[7]
for r, _ in rows('Candidates', 7):
    data[r[9]]['review']['focus'] = r[7]

changes = []
for key, evidence in data.items():
    file = folder / (key + '.json')
    raw = file.read_bytes()
    module = json.loads(raw)
    exercise = module['exercise']
    if exercise['id'] != key or sorted(s['slot'] for s in evidence['studies']) != [1, 2]:
        raise ValueError(key)
    if sorted(v['originalSlot'] for v in evidence['videos'] if v['originalSlot']) != ['1', '2']:
        raise ValueError(key)
    if exercise.get('evidence') == evidence:
        continue
    if 'evidence' in exercise:
        raise ValueError(f'Review existing evidence before replacing it: {key}')
    newline = b'\r\n' if b'\r\n' in raw else b'\n'
    marker = b'"exercise": {' + newline
    block = json.dumps(evidence, indent=2, ensure_ascii=False).encode().replace(b'\n', newline + b'    ')
    result = raw.replace(marker, marker + b'    "evidence": ' + block + b',' + newline, 1)
    exercise['evidence'] = evidence
    if json.loads(result) != module:
        raise ValueError(key)
    changes.append((file, result))
for file, result in changes:
    file.write_bytes(result)
print(len(data), 'matched,', len(changes), 'updated')
