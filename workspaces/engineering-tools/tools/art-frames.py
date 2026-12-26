"""用项目原生画布离线看同一时刻的两版，输出到指定的新目录。"""
import argparse
import base64
import html
import json
from pathlib import Path
import shutil

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[3]
REGISTRY = json.loads((ROOT / "workspaces/audiovisual-interaction/art/assets.json").read_text("utf-8"))

# 只用浏览器的画布和图像解码器。按 RGBA 比较，包含透明图层。
INIT = """async ({src, spec}) => {
  const opening = spec.source === 'opening';
  const module = src ? await import(src) : null;
  if (spec.source === 'fx') {
    window.frame = () => module[spec.fn]().toDataURL();
    return;
  }
  let canvas, scene;
  window.frame = t => {
    if (!scene || !spec.seek) {
      canvas = document.createElement('canvas');
      canvas.width = 1024; canvas.height = 576;
      scene = opening ? module.createOpening(canvas) : createBattleStudy(canvas);
    }
    const duration = opening ? scene.duration : scene.lengths[spec.effect];
    if (t > duration) throw Error('时刻超出片长 ' + duration);
    if (opening) scene.render(t, 0);
    else scene.render(spec.effect, t, spec.view, spec.mode || 0);
    return canvas.toDataURL();
  };
}"""

DIFF = """async pair => {
  const [a,b] = await Promise.all(pair.map(async url => {
    const image = new Image();
    image.src = url;
    await image.decode();
    const c = document.createElement('canvas');
    c.width = image.width; c.height = image.height;
    const g = c.getContext('2d', {willReadFrequently:true});
    g.drawImage(image,0,0);
    return g.getImageData(0,0,c.width,c.height);
  }));
  const w = a.width, h = a.height;
  if (w !== b.width || h !== b.height) throw Error('两版画幅不同');
  const left = new Uint32Array(a.data.buffer), right = new Uint32Array(b.data.buffer);
  let pixels = 0, x0=w, x1=-1, y0=h, y1=-1;
  for (let i=0; i<left.length; i++) {
    if (left[i] === right[i]) continue;
    pixels++;
    const x = i % w, y = Math.floor(i/w);
    x0=Math.min(x0,x); y0=Math.min(y0,y);
    x1=Math.max(x1,x); y1=Math.max(y1,y);
  }
  return {size:[w,h], pixels, bounds:pixels ? [x0,y0,x1,y1] : null};
}"""


def data_url(path, media):
    return "data:" + media + ";base64," + base64.b64encode(path.read_bytes()).decode("ascii")


def renderer(context, source, spec):
    page = context.new_page()
    url = None
    if spec["source"] == "battle":
        page.add_script_tag(content=source.read_text("utf-8"))
    else:
        url = data_url(source, "text/javascript")
    page.evaluate(INIT, {"src": url, "spec": spec})
    return page


def compare(context, name, args):
    spec = REGISTRY["samples"][name].copy()
    files = REGISTRY["files"]
    spec["seek"] = args.seek
    source = ROOT / files[spec["source"]]["path"]
    if args.table:
        spec["view"] = "table"
    if args.mode:
        spec["mode"] = args.mode
    left = renderer(context, source, spec)
    right = renderer(context, args.candidate or source, spec)
    times = spec.get("times", [None])
    # 默认每帧新建场景。专门检查拖动时才沿用同一画布倒序定位。
    order = reversed(times) if args.seek else times
    other = {t: right.evaluate("t => frame(t)", t) for t in order}
    rows = []
    for time in times:
        a = left.evaluate("t => frame(t)", time)
        b = other[time]
        result = left.evaluate(DIFF, [a, b])
        if not args.table and not args.mode and time == spec.get("pose"):
            saved = data_url(ROOT / files[name]["path"], "image/png")
            result["platePixels"] = left.evaluate(DIFF, [saved, a])["pixels"]
        result.update(sample=name, seconds=time)
        if args.out:
            for side, image in (("a", a), ("b", b)):
                filename = f"{name}-{time if time is not None else 'sheet'}-{side}.png"
                (args.out / filename).write_bytes(base64.b64decode(image.split(",", 1)[1]))
                result[side] = filename
        rows.append(result)
    left.close()
    right.close()
    return rows


def report(args, rows):
    label = "改稿" if args.candidate else ("原稿倒序定位" if args.seek else "原稿复绘")
    title = "同帧对照 · 左为原稿，右为" + label
    body = ['<!doctype html><html lang="zh-CN"><meta charset="utf-8"><title>' + title + '</title>',
            '<style>body{background:#171415;color:#eee4cd;font:16px system-ui;margin:2vw}'
            'img{width:49.8%;image-rendering:pixelated}a{color:inherit}h2{font-size:1em;margin:2em 0 .5em}</style>',
            '<h1>' + title + '</h1><p>点击图片看原尺寸。差异数只用来定位改动。</p>']
    for row in rows:
        t = row["seconds"]
        caption = row["sample"] + (f" · {t:.2f} 秒" if t is not None else "")
        body.append(f'<h2>{html.escape(caption)} · 差异 {row["pixels"]} 像素</h2>')
        for side in ("a", "b"):
            image = row[side]
            body.append(f'<a href="{image}"><img src="{image}" alt="{side}"></a>')
    (args.out / "index.html").write_text("\n".join(body) + "</html>", "utf-8")
    report_data = {"candidate": str(args.candidate) if args.candidate else None,
                   "table": args.table, "mode": args.mode, "seek": args.seek, "frames": rows}
    (args.out / "frames.json").write_text(json.dumps(report_data, ensure_ascii=False, indent=2), "utf-8")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("sample", choices=[*REGISTRY["samples"], "all"])
    parser.add_argument("--candidate", type=Path, help="同一接口的本地改稿 JS 或 MJS")
    parser.add_argument("--out", type=Path, help="保存页面、帧图与统计的新目录")
    parser.add_argument("--seek", action="store_true", help="用同一原稿正序和倒序定位，检查连续播放差异")
    parser.add_argument("--table", action="store_true", help="切到施法整桌")
    parser.add_argument("--mode", type=int, choices=[0, 1, 2], default=0, help="分流画法")
    args = parser.parse_args()
    if args.candidate and args.seek:
        parser.error("--seek 请单独检查原稿，改稿比较使用独立画布")
    if args.candidate and (args.sample == "all" or not args.candidate.is_file()):
        parser.error("请指定一个样本和对应的改稿源文件")
    if args.table and args.sample not in ("bone", "ward", "claw"):
        parser.error("--table 只用于三种施法")
    if args.mode and args.sample != "flow":
        parser.error("--mode 只用于分流")
    if args.out:
        if args.out.exists():
            parser.error("输出目录已存在，请另取新名")
        args.out.mkdir(parents=True)
    samples = REGISTRY["samples"] if args.sample == "all" else [args.sample]
    chrome = Path("C:/Program Files/Google/Chrome/Application/chrome.exe")
    with sync_playwright() as pw:
        executable = str(chrome) if chrome.is_file() else shutil.which("google-chrome")
        browser = pw.chromium.launch(executable_path=executable, headless=True)
        context = browser.new_context(offline=True, service_workers="block")
        context.route("**/*", lambda route: route.abort())
        rows = [row for name in samples for row in compare(context, name, args)]
        browser.close()
    if args.out:
        report(args, rows)
    print(json.dumps(rows, ensure_ascii=False))
    if not args.candidate and any(row["pixels"] for row in rows):
        raise SystemExit("原稿两次定位有差异，请复查。")


if __name__ == "__main__":
    main()
