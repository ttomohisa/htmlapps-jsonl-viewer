const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');
const fixture = (name, body) => ({name, mimeType:'application/json', buffer:Buffer.from(body)});
async function checkControlNames(page, language, mobile) {
  const ja = language === 'ja';
  const files = ja ? '開いているファイル' : 'Open files';
  const controls = [
    ['#fileManager', 'region', files],
    ['.view-switch', 'group', ja ? '表示切替' : 'View mode'],
    ['#pageJump', 'spinbutton', ja ? 'ページ番号' : 'Page number']
  ];
  if (mobile) controls.push(
    ['#fileSelect', 'combobox', files],
    ['#mobileBottomBar', 'navigation', ja ? 'セクション' : 'Sections']
  );
  for (const [selector, role, name] of controls) {
    const named = page.getByRole(role, {name, exact:true});
    assert.ok(await page.locator(selector).and(named).isVisible(), `${selector} should be a ${role} named "${name}"`);
  }
}
(async () => {
  const browser=await chromium.launch({headless:true,...(process.env.BROWSER_CHANNEL?{channel:process.env.BROWSER_CHANNEL}:{})});
  try {
    for(const artifact of ['dist/index.html','dist/index.self-extract.html']) {
      const context=await browser.newContext({viewport:{width:1360,height:900},locale:'en-US'});
      const page=await context.newPage(),errors=[],requests=[];
      page.on('pageerror',e=>errors.push(e.message));
      page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
      await context.route(/^https?:/,r=>{requests.push(r.request().url());return r.abort();});
      await page.goto(pathToFileURL(path.resolve(__dirname,'..',artifact)).href);
      await page.locator('#fileInput').setInputFiles([
        fixture('mixed.ndjson','\uFEFF{"name":"alpha","value":-0}\r\n{"name":"beta","value":"two"}\r\ninvalid\r\n\r\n[1,2]\r\n'),
        fixture('empty.jsonl','')
      ]);
      await page.waitForFunction(()=>document.querySelector('#dataTableWrap').textContent.includes('alpha'));
      assert.equal(await page.locator('#dataTableWrap tbody tr').count(),5);
      assert.match(await page.locator('#fieldsTableWrap').textContent(),/Mixed/);
      const zero = page.locator('#dataTableWrap').getByRole('button', {name:'-0', exact:true});
      assert.ok(await zero.isVisible());
      await zero.click();
      assert.equal(await page.locator('#cellValue').textContent(), '-0');
      assert.equal(await page.locator('#cellType').textContent(), 'integer');
      await page.keyboard.press('Escape');
      await page.locator('#recordModeButton').click();
      assert.match(await page.locator('#recordList').textContent(),/alpha/);
      assert.match(await page.locator('.record-pre').first().textContent(), /"value": -0/);
      await page.locator('#tableModeButton').click();
      await page.locator('#outputFilename').fill('review-custom');
      const downloading=page.waitForEvent('download');await page.locator('#downloadCsvButton').click();
      const download=await downloading;assert.equal(download.suggestedFilename(),'review-custom.csv');
      const csv=fs.readFileSync(await download.path(),'utf8');assert.match(csv,/__line/);assert.match(csv,/alpha/);assert.match(csv,/invalid/);
      assert.match(csv, /,alpha,-0,/);
      await page.locator('.file-tab').nth(1).click();
      await page.waitForFunction(()=>document.querySelector('#statusBanner').textContent.includes('no lines'));
      assert.equal(await page.locator('#dataTableWrap tbody tr').count(),0);
      const large=Array.from({length:12000},(_,i)=>JSON.stringify({index:i,text:'chunk-'.repeat(30)})).join('\n');
      await page.locator('#fileInput').setInputFiles(fixture('large.jsonl',large));
      await page.waitForFunction(()=>document.querySelector('#summaryGrid').textContent.includes('12,000'));
      await page.locator('#pageSizeSelect').selectOption('50');
      await page.waitForFunction(()=>document.querySelectorAll('#dataTableWrap tbody tr').length===50);
      await page.locator('#nextButton').click();
      await page.waitForFunction(()=>document.querySelector('#dataTableWrap tbody tr td')?.textContent==='51');
      await checkControlNames(page, 'en', false);
      await page.locator('#languageButton').click();assert.equal(await page.locator('html').getAttribute('lang'),'ja');
      await checkControlNames(page, 'ja', false);
      await page.locator('#helpButton').focus();await page.keyboard.press('Enter');assert.equal(await page.locator('#helpDialog').evaluate(x=>x.open),true);await page.keyboard.press('Escape');
      await page.setViewportSize({width:320,height:700});await page.locator('[data-mobile-target="data"]').click();
      for (const language of ['ja', 'en', 'ja']) {
        if (await page.locator('html').getAttribute('lang') !== language) await page.locator('#languageButton').click();
        await checkControlNames(page, language, true);
        assert.equal(await page.locator('#pageJump').inputValue(), '2');
        assert.match(await page.locator('#fileSelect option:checked').textContent(), /large\.jsonl/);
      }
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
      await page.reload();assert.equal(await page.locator('.file-tab').count(),0);assert.equal(await page.locator('html').getAttribute('lang'),'ja');
      assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);
      await context.close();console.log(`PASS ${artifact}: real Worker, BOM/CRLF, invalid/blank/empty, >2 MiB paging, CSV filename/content, EN/JA, keyboard dialog, 320px, reload, no errors/network`);
    }
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
