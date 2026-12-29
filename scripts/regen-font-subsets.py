import glob, os, subprocess, sys, urllib.request
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

os.makedirs('/tmp/notofonts', exist_ok=True)
SRC = {
 'sans': 'https://raw.githubusercontent.com/google/fonts/main/ofl/notosanssc/NotoSansSC%5Bwght%5D.ttf',
 'serif': 'https://raw.githubusercontent.com/google/fonts/main/ofl/notoserifsc/NotoSerifSC%5Bwght%5D.ttf',
}
for k, u in SRC.items():
    dst = f'/tmp/notofonts/{k}-vf.ttf'
    if not os.path.exists(dst) or os.path.getsize(dst) < 1000000:
        print('downloading', k, flush=True)
        urllib.request.urlretrieve(u, dst)
    print(k, os.path.getsize(dst), flush=True)

chars = set()
paths = []
for pat in ['content/*.json', 'lib/*.ts', 'lib/*.json', 'components/**/*.tsx', 'components/**/*.ts']:
    paths += glob.glob(pat, recursive=True)
for p in paths:
    try:
        t = open(p, encoding='utf-8').read()
    except Exception:
        continue
    chars |= {ch for ch in t if ord(ch) >= 0x20}
for rng in [(0x20, 0x7E), (0x3000, 0x303F), (0xFF01, 0xFF5E), (0x2010, 0x2027)]:
    chars |= {chr(c) for c in range(rng[0], rng[1] + 1)}
chars |= set('·—–…“”‘’→←↑↓•℃§×÷±°√≤≥≈≠℃‰')
text = ''.join(sorted(chars))
open('/tmp/notofonts/corpus.txt', 'w', encoding='utf-8').write(text)
print('corpus chars:', len(text), 'cjk+:', sum(1 for ch in text if ord(ch) > 0x2E7F), flush=True)

for fam in ['sans', 'serif']:
    for w in (400, 700):
        f = TTFont(f'/tmp/notofonts/{fam}-vf.ttf')
        instantiateVariableFont(f, {'wght': w}, inplace=True)
        tmp = f'/tmp/notofonts/{fam}-{w}.ttf'
        f.save(tmp)
        out = f'public/fonts/{fam}-{w}.woff2'
        subprocess.run([sys.executable, '-m', 'fontTools.subset', tmp,
                        '--text-file=/tmp/notofonts/corpus.txt', '--unicodes=U+0020-007E',
                        '--flavor=woff2', '--no-hinting', '--name-IDs=1,2',
                        '--output-file=' + out], check=True)
        print(out, os.path.getsize(out), flush=True)

corpus = open('/tmp/notofonts/corpus.txt', encoding='utf-8').read()
ok = True
for fam in ['sans', 'serif']:
    for w in (400, 700):
        cm = TTFont(f'public/fonts/{fam}-{w}.woff2').getBestCmap()
        miss = sorted({ch for ch in corpus if ord(ch) > 0x20 and ord(ch) not in cm})
        print(fam, w, 'missing:', len(miss), repr(''.join(miss[:40])), flush=True)
        if miss: ok = False
print('ALL COVERED' if ok else 'COVERAGE GAPS')
