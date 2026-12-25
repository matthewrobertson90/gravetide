# GRAVETIDE encyclopaedia - packs the game's pictures: a small sprite sheet per family for lists, larger sheets for pages, big ones alone. Called by build.js with the path of a json file.
import json, math, os, sys
from PIL import Image
J = json.load(open(sys.argv[1])); A, O = J['root'] + '/assets/', J['out'] + '/'; pics = J['pics']; S, L = 128, 320
def im(p, n, wide=False):
    i = Image.open(A + p + '.webp').convert('RGBA')
    if wide: w = n; h = round(n * i.height / i.width); return i.resize((w, h), Image.LANCZOS)
    k = n / max(i.size); i = i.resize((max(1, round(i.width * k)), max(1, round(i.height * k))), Image.LANCZOS); t = Image.new('RGBA', (n, n)); t.paste(i, ((n - i.width) // 2, (n - i.height) // 2)); return t
at = {}
def sheets(name, P, n, per, q):
    for s in range(0, len(P), per * per):
        part = P[s:s + per * per]; rows = math.ceil(len(part) / per); W = Image.new('RGBA', (per * n, rows * n)); f = f'{name}{s // (per * per)}'
        for j, p in enumerate(part): W.paste(im(p, n), (j % per * n, j // per * n)); at.setdefault(p, {})[name[0]] = [f, j % per, j // per, per, rows]
        flat = all(Image.open(A + p + '.webp').mode == 'RGB' for p in part); (W.convert('RGB') if flat else W).save(O + 'img/' + f + '.webp', quality=q, method=5)
fam = {}
for p in pics:
    if p.startswith('letter/'): continue
    fam.setdefault(p.split('/')[0], []).append(p)
order = [p for k in ['skill', 'sup', 'knack', 'item', 'lure', 'mon', 'chart', 'prop', 'ui', 'bio'] for p in sorted(fam.get(k, []))]; assert len(order) == sum(map(len, fam.values())), set(fam)
small = {}
for p in order: small.setdefault({'skill': 'a', 'sup': 'a', 'knack': 'a', 'item': 'b', 'lure': 'c', 'mon': 'c', 'chart': 'c', 'prop': 'c'}.get(p.split('/')[0], 'c'), []).append(p)
for k, P in small.items(): sheets('s' + k, P, S, 12, 82)
sheets('l', order, L, 4, 80)
letters = sorted(p for p in pics if p.startswith('letter/'))
for s in range(0, len(letters), 12): # letters are 4 by 3
    part = letters[s:s + 12]; W = Image.new('RGB', (4 * 400, math.ceil(len(part) / 4) * 300))
    for j, p in enumerate(part): W.paste(im(p, 400, True).convert('RGB').resize((400, 300)), (j % 4 * 400, j // 4 * 300)); at[p] = {k: [f'letters{s // 12}', j % 4, j // 4, 4, math.ceil(len(part) / 4)] for k in 'sl'}
    W.save(O + f'img/letters{s // 12}.webp', quality=78, method=5)
hero = {}
for pre, n in J['heroes']:
    d, b = os.path.split(pre)
    for f in sorted(os.listdir(A + d)):
        k = f[:-5]
        if not f.endswith('.webp') or not f.startswith(b) or k.endswith('_a') or (d == 'bio' and k not in '012345'): continue
        i = Image.open(A + d + '/' + f); i = i.convert('RGBA' if i.mode == 'RGBA' else 'RGB'); i.thumbnail((n, n), Image.LANCZOS); o = 'img/' + (d + '-' + k).replace('/', '-').replace('_', '-') + '.webp'; i.save(O + o, quality=80, method=5); hero[d + '/' + k] = [o, i.width, i.height]
B = 'ui/bronze/'
for f in ['panel', 'thin', 'quiet', 'lit', 'go', 'go_h', 'slot', 'chip', 'rail', 'div', 'tab', 'n0', 'n1', 'k0', 'k1', 'j0', 'med', 's0', 's1', 's2', 's3', 's4', 'iron', 'rnd', 'crest', 'track', 'bead']: Image.open(A + B + f + '.webp').save(O + f'img/b-{f}.webp', quality=88, method=5) if False else open(O + f'img/b-{f}.webp', 'wb').write(open(A + B + f + '.webp', 'rb').read())
for a, b, n in [('bio/title_l', 'title', 1600), ('bio/sea_l', 'sea', 1600), ('bio/sea_p', 'sea-p', 1100)]:
    i = Image.open(A + a + '.webp').convert('RGB'); i.thumbnail((n, 2000), Image.LANCZOS); i.save(O + f'img/{b}.webp', quality=80, method=5)
json.dump({'at': at, 'hero': hero}, open(O + 'data/pics.json', 'w'), separators=(',', ':')); t = open(O + 'data/pics.json').read().replace('},"', '},\n"'); open(O + 'data/pics.json', 'w').write(t)
