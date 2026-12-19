'use strict';
// Optional authoring check. The sample itself needs only a local browser.
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');

async function check(browser) {
  const page = await browser.newPage({ viewport: {width: 1440, height: 900}, offline: true });
  const errors = [];
  page.on('pageerror', err => errors.push(err.message));
  page.on('requestfailed', req => errors.push(req.url()));
  page.on('request', req => {
    if (!req.url().startsWith('file:')) errors.push(req.url());
  });
  await page.goto(pathToFileURL(path.join(__dirname, 'index.html')).href);
  assert.equal(await page.locator('.drawing canvas').count(), 3);

  const total = await page.evaluate(() => {
    const source = document.querySelector('#source'), jar = document.querySelector('#jar');
    if (source.naturalWidth !== 378 || source.naturalHeight !== 324 ||
        jar.naturalWidth !== 448 || jar.naturalHeight !== 464) throw Error('原版图版尺寸不符');
    const blood = new Set(Object.entries(Woodcut.swatch)
      .filter(([key]) => key.startsWith('r')).map(([, hex]) => parseInt(hex.slice(1),16)));
    let count = 0;
    for (const [id, item] of Object.entries(items)) for (const density of [27,54]) {
      let previous;
      for (const shape of [0,1]) {
        const label = id + '/' + density + '/' + shape;
        let mask;
        const plain = [];
        for (const engraving of [false,true]) {
          let last = -1;
          for (const fill of [0,.5,1]) {
            const canvas = stamp(id,{density,shape,engraving},fill);
            const {width, height} = canvas;
            if (width !== density * item.w || height !== density * item.h) throw Error(label + ' 占格');
            const data = canvas.getContext('2d').getImageData(0,0,width,height).data;
            let silhouette = '', red = 0;
            for (let i = 0; i < data.length; i += 4) {
              if (![0,255].includes(data[i+3])) throw Error(label + ' 半透明边缘');
              const x = i/4 % width, y = Math.floor(i/4 / width);
              if (data[i+3] && (!x || !y || x === width-1 || y === height-1)) {
                throw Error(label + ' 相邻器物之间未留空');
              }
              silhouette += data[i+3] ? '1' : '0';
              if (blood.has((data[i] << 16) | (data[i+1] << 8) | data[i+2])) red++;
            }
            mask ??= silhouette;
            if (mask !== silhouette) throw Error(label + ' 腔体或刻纹改变轮廓');
            if ((!fill && red) || red <= last) throw Error(label + ' 红腔面积');
            if (!engraving) plain.push(data);
            else if (plain.shift().every((c, i) => data[i] === c)) throw Error(label + ' 无刻纹变化');
            last = red;
            count++;
          }
        }
        if (previous === mask) throw Error(label + ' 轮廓相同');
        previous = mask;
      }
    }
    return count;
  });
  assert.equal(total, 96);
  const press = selector => page.locator(selector).first().click({timeout: 3500});
  for (const name of ['bell', 'axe', 'bird', 'whale']) {
    await press('[data-item=' + name + ']');
    for (const mode of ['form', 'density', 'finish']) {
      await press('[data-mode=' + mode + ']');
      if (mode !== 'form') await press('[data-form="1"]');
      const widths = await page.locator('.drawing canvas').evaluateAll(cs => cs.map(c => c.width));
      assert.equal(new Set(widths).size, 1);
    }
  }
  for (const n of [62,86]) {
    await press('[data-size="' + n + '"]');
    const box = await page.locator('[data-pick=whale]').first().boundingBox();
    assert.equal(box.width, n*3);
    assert.equal(box.height, n);
  }
  for (const level of [0,.5,1]) await press('[data-fill="' + level + '"]');
  for (const label of ['half','full','dry']) await press('[data-water=' + label + ']');
  await press('#shadow');
  assert.ok(await page.locator('[data-fill="1"]').isDisabled());
  await press('#shadow');
  await press('#grid');
  await press('[data-pick=bird]');
  assert.equal(await page.locator('[data-item=bird]').getAttribute('aria-pressed'), 'true');
  await press('.proof');
  const title = await page.locator('#detailTitle').innerText();
  await page.keyboard.press('ArrowRight');
  assert.notEqual(await page.locator('#detailTitle').innerText(), title);
  await page.keyboard.press('Escape');
  assert.ok(await page.locator('dialog').isHidden());

  await page.setViewportSize({width:390,height:844});
  for (const i of [0,1,2]) {
    await press('[data-version="' + i + '"]');
    for (const selector of ['.proof','.rack']) {
      assert.deepEqual(await page.locator(selector).evaluateAll(els => els.map(e=>!e.hidden)),
        [0,1,2].map(n => n === i));
    }
  }
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  assert.deepEqual(errors, []);
  console.log('通过 · ' + total + ' 种候选绘制，轮廓、腔体、刻纹、两档实寸、断网交互与窄屏切换');
}

(async () => {
  const browser = await chromium.launch({executablePath: process.env.CHROMIUM});
  try { await check(browser); } finally { await browser.close(); }
})();
