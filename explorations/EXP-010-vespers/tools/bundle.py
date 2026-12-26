"""Make and test the editable offline source pack. Only the art, player and local build tools travel."""
from hashlib import sha256
import json
from pathlib import Path
import subprocess
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED
from playwright.sync_api import sync_playwright
from proofs import ROOT, PROOFS, SCRATCH, ARG, unpack

FILES = ['battle-study.js','opening.mjs','ritual-fx.mjs']
INCLUDE = [
    'index.html', 'play/seventh.html', 'play/vespers.js', 'play/before.js',
    'tools/make.mjs','tools/proofs.py','tools/plates.js','tools/reel.py',
    'src/review.html','src/review.css','src/review.js',
    *[f'src/r{i}.mjs' for i in range(1,9)],
    *[f'{base}/{file}' for file in FILES for base in ('editable','original')]
]

def digest(path):
    return sha256(path.read_bytes()).hexdigest()

def package():
    work=SCRATCH/'portable'
    work.mkdir(parents=True,exist_ok=True)
    archive=SCRATCH/'vespers-source.zip'
    readme=(ROOT/'README.md').read_text('utf-8').split('### 编辑与复绘\n')[1].split('### 复核入口')[0]
    instructions='Bloodletting · 暮祷 / 第八稿\n'+readme.replace(chr(96),'')
    guide='使用说明.txt'
    with ZipFile(archive,'w',compression=ZIP_DEFLATED) as z:
        for name in [guide]+INCLUDE:
            data=instructions.encode('utf-8-sig') if name==guide else (ROOT/name).read_bytes()
            entry=ZipInfo(name,(2026,12,15,0,0,0))
            z.writestr(entry,data,compress_type=ZIP_DEFLATED,compresslevel=9)
    with ZipFile(archive) as z:
        assert z.testzip() is None
        assert set(z.namelist())==set([guide]+INCLUDE)
        for name in [guide]+INCLUDE:
            file=work / name
            assert file.resolve().is_relative_to(work.resolve())
            file.parent.mkdir(exist_ok=True,parents=True)
            file.write_bytes(z.read(name))
    # Recreate the final and previous pages using only the files from the archive.
    for m in ['play','edit',8]:
        subprocess.run(['node','tools/make.mjs',str(m)],cwd=work,check=True)
    for file in INCLUDE:
        assert digest(ROOT/file)==digest(work/file),file
    for file in FILES:
        assert digest(work/'editable'/file)==digest(work/'scratch'/file),file
    # Prove the edit command reads the artist's copy, without touching shipped artwork.
    probe = work/'editable/battle-study.js'
    source = probe.read_bytes()
    needle = b'// PREVIEW_INPUT_CHECK\n'
    try:
        probe.write_bytes(needle+source)
        subprocess.run(['node','tools/make.mjs','edit'],cwd=work,check=True)
        assert needle in (work/'scratch/preview.html').read_bytes()
        assert needle+source == probe.read_bytes()
        assert digest(ROOT/'index.html')==digest(work/'index.html')
    finally:
        probe.write_bytes(source)
        subprocess.run(['node','tools/make.mjs','edit'],cwd=work,check=True)
    return archive,work

def check_art():
    repo=ROOT.parents[1]
    assets=json.loads((repo/'workspaces/audiovisual-interaction/art/assets.json').read_text('utf-8'))
    registered={}
    for name,spec in assets['files'].items():
        if 'sha256' in spec:
            assert digest(repo/spec['path'])==spec['sha256'],name
            registered[name]=spec['sha256']
    return registered

def check_gallery(browser,work):
    page=browser.new_page(offline=True,service_workers='block',viewport={'width':1440,'height':900})
    errors=[]
    page.on('pageerror',lambda err:errors.append(str(err)))
    page.on('console',lambda msg:errors.append(msg.text) if msg.type=='error' else None)
    page.on('request',lambda req: errors.append(req.url) if not req.url.startswith(('file:','data:')) else None)
    for target,n in [(work/'index.html',8),(work/'play/seventh.html',7),(work/'scratch/preview.html',8)]:
        page.goto(target.as_uri())
        raw=unpack(page.locator('#right canvas').evaluate('e=>e.toDataURL()'))
        assert raw==(PROOFS/f'r{n}'/'duel.png').read_bytes(),target
        print(target.name,'matches','R'+str(n),flush=True)
    page.goto((PROOFS/'index.html').as_uri())
    pictures=set()
    options=0
    for i in range(8):
        page.locator('#rounds a').nth(i).click()
        page.wait_for_function('n=>document.querySelector("#folio").innerText.includes("R0"+n)',arg=i+1)
        assert page.locator('#notes dd').count()==4
        for view in page.locator('#views button').all():
            view.click()
            for version in page.locator('#versions button').all() or [None]:
                if version:
                    version.click()
                image=page.locator('#image')
                result=image.evaluate('async i=>{await i.decode();return [i.src,i.naturalWidth,i.naturalHeight,i.src===i.parentNode.href]}')
                assert result[1]>0 and result[2]>0 and result[3],result
                pictures.add(result[0])
                options+=1
    page.locator('#gray').click()
    assert page.locator('#image').evaluate('c=>getComputedStyle(c).filter')=='grayscale(1)'
    for w,h in [(1440,900),(1061,720),(768,1024),(390,844),(320,635)]:
        page.set_viewport_size(dict(width=w,height=h))
        assert page.evaluate('()=>document.body.scrollWidth<=window.innerWidth'),w
    assert not errors, errors
    page.close()
    return dict(options=options,uniquePictures=len(pictures),errors=errors)

def main():
    archive,work=package()
    registered=check_art()
    with sync_playwright() as pw:
        browser=pw.chromium.launch(**ARG)
        result=check_gallery(browser,work)
        browser.close()
    print(result)
    report=dict(sourcePackSHA256=digest(archive),entries=len(INCLUDE)+1,artInputSHA256=registered,
                gallery=result,rebuilt=['index.html','play/seventh.html','scratch/preview.html'],
                editableMatchesR8=True,isolatedEditVerified=True)
    archive.replace(ROOT/archive.name)
    (PROOFS/'delivery.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n','utf-8')
    print(len(registered),'registered checksums, source archive ready')

if __name__=='__main__':
    main()
