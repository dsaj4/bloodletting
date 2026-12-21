"""Rebuild the pinned first-act web demo using Python 3.10+ and Node 24."""
from pathlib import Path
import hashlib
import json
import re
import subprocess
import sys
import tempfile
import zipfile

HERE = Path(__file__).resolve().parent
INPUT = '9977beff6355db01e70f07ca59c1e6a7d3bb72488aba280597afe3f16a4b7517'


def digest(file):
    return hashlib.sha256(file.read_bytes()).hexdigest()


def require(condition, message):
    if not condition:
        raise ValueError(message)


def run(root, step):
    subprocess.run(['node', '--permission', '--allow-fs-read=.', '--allow-fs-write=.', step],
                   cwd=root, check=True, timeout=90)


def once(page, anchor, addition):
    require(page.count(anchor) == 1, 'Unexpected scene anchor ' + anchor)
    return page.replace(anchor, addition + anchor)


def assemble(root, out):
    archive = HERE / 'inputs.zip'
    require(digest(archive) == INPUT, 'Input archive changed')
    with zipfile.ZipFile(archive) as z:
        z.extractall(root)
    m = json.loads((root / 'inputs.json').read_bytes())
    for path, expected in {**m['sourceFiles'], **m['art']}.items():
        require(digest(root / path) == expected, path)
    for step in m['build']:
        run(root, step)
    for path, expected in m['rebuilt'].items():
        require(digest(root / path) == expected, 'Baseline mismatch ' + path)

    game = (root / m['build'][-2]).with_name('demo.html')
    sound = (root / m['build'][-1]).with_name('ebb-tide.html')
    read = lambda path: path.read_text(encoding='utf8')
    art = read(root / 'ink/plates.json')
    page = read(game)
    cards = json.loads(re.search(r'for\(const v of (\[\{"id":"VSL-0015".*?\])\)cards.push', page)[1])
    sheets = json.loads(art)
    require(len(cards) == len(sheets) == 56, 'Wrong item count')
    for card in cards:
        item = sheets[str(card['tide'])]
        require(len(item['rack']) == 1 + bool(card.get('wide')) and item['orbit'], card['name'])
    painter = read(root / 'ink/liquid.js') + '\n' + read(HERE / 'renderer.js')
    page = once(page, 'Voyage.prime();\n// A separate choose-your-start drawer.',
                '((atlas)=>{\n' + painter + '\n})(' + art + ');\n')
    page = once(page, '<title>赤潮圣堂 · Bloodletting</title>', '<meta name="bloodletting-version" content="act1-20261221-r1">\n')
    page = once(page, '<title>赤潮圣堂 · Bloodletting</title>', '<link rel="icon" type="image/svg+xml" href="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA2NCA2NCI+PHJlY3Qgd2lkdGg9IjY0IiBoZWlnaHQ9IjY0IiByeD0iMTMiIGZpbGw9IiMxOTBmMTYiLz48cGF0aCBkPSJNMzIgNkMyNyAyMCAxNCAyOSAxNCAzOWExOCAxOCAwIDAgMCAzNiAwQzUwIDI5IDM3IDIwIDMyIDZaIiBmaWxsPSIjYTQyNjMwIiBzdHJva2U9IiNlYmM2ODgiIHN0cm9rZS13aWR0aD0iMyIvPjxwYXRoIGQ9Ik0yMiA0MXExIDcgOCA4IiBmaWxsPSJub25lIiBzdHJva2U9IiNmZmRkYjAiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLXdpZHRoPSIzIi8+PC9zdmc+">\n')
    page = page.replace(' | 退潮时分 · 器物试用', ' | 退潮时分 · 第一幕')
    game.write_bytes(page.encode('utf8'))
    run(root, m['build'][-1])
    require('name="bloodletting-audio-input" content="' + digest(game) + '"' in read(sound),
            'Audio derived from wrong input')
    require(digest(sound.with_name('demo.html')) == m['rebuilt'][sound.with_name('demo.html').relative_to(root).as_posix()],
            'Unrelated scene was changed')
    files = {'plain.html': game, 'public/index.html': sound}
    hashes = {name: digest(path) for name, path in files.items()}
    lock = HERE / 'sha256.json'
    if lock.is_file():
        require(hashes == json.loads(lock.read_bytes()), 'Unexpected output')
    out.mkdir(parents=True, exist_ok=False)
    (out / 'public').mkdir()
    for name, src in files.items():
        (out / name).write_bytes(src.read_bytes())
    print(json.dumps(hashes, indent=2))


if __name__ == '__main__':
    if len(sys.argv) != 2:
        sys.exit('python build.py <new-output-directory>')
    with tempfile.TemporaryDirectory() as tmp:
        assemble(Path(tmp), Path(sys.argv[1]))
