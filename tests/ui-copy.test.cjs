'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
for(const artifact of ['src/index.template.html','jsonl-viewer.html']){
  const html=fs.readFileSync(path.join(root,artifact),'utf8');
  test(artifact+': short copy and matching translations',()=>{
    assert.match(html,/<h1 id="heroTitle" data-i18n="introTitle">JSONL \/ NDJSONを開く<\/h1>/);
    assert.match(html,/<p data-i18n="lead">データの中身や、読み取れない行を確認できます。<\/p>/);
    assert.match(html,/introTitle:'Open JSONL \/ NDJSON'/);
    assert.match(html,/lead:'Browse records and find lines that cannot be parsed\.'/);
    assert.match(html,/dropTitle:'Drop files here'/);
    assert.match(html,/dropBody:'Or choose a file with the button below\.'/);
    assert.doesNotMatch(html,/helpCancel|helpSuccessor/);
    const config = require('../app.config.json');
    {
    const expected = /(?:^|[\\/])src[\\/]/.test(artifact) ? '<!--BK:VERSION-->' : config.version;
    assert.doesNotMatch(html, /<[^>]*\b(?:class="version(?:-badge)?"|id="versionBadge")/);
    const footer = html.match(/<footer\b[^>]*data-bk-footer[\s\S]*?<\/footer>/)[0];
    const about = html.match(/<details [^>]*data-bk-about[^>]*>[\s\S]*?<dd[^>]*>([^<]*(?:<!--BK:VERSION-->)?[^<]*)<\/dd>/);
    assert.ok(footer.includes('v' + expected));
    assert.equal(about[1].replace(/^v/, ''), expected);
  }
  });
  test(artifact+': header typography and local badge responsive',()=>{
    assert.match(html,/\.brand-name \{[^}]*font-size:\s*16px;/);
    assert.match(html,/\.brand-name \{ font-size: 14px; \}/);
    assert.match(html,/#brandName \{[^}]*font-family:\s*Arial,Helvetica,sans-serif;[^}]*font-size:\s*16px;[^}]*font-weight:\s*700;/);
    assert.match(html,/#brandName \{ font-size: 14px; \}/);
    assert.match(html,/body\[data-mobile-page="fields"\] \.page-intro/);
    assert.match(html,/body\[data-mobile-page="data"\] \.page-intro/);
    assert.match(html,/document\.body\.dataset\.mobilePage=page;/);
    assert.match(html,/-webkit-text-size-adjust:\s*100%/);
    assert.match(html,/@media\s*\(max-width:\s*820px\)\s*\{\s*\.local-badge[^{}]*\{\s*display:\s*none\b/);
    assert.match(html,/<div class="local-badge">/);
    assert.match(html,/localBadge:'Fully local processing'/);
    assert.match(html,/id="mobileCloseFileButton"/);
    assert.match(html,/\.mobile-close-file \{ display: none; \}/);
    assert.match(html,/\.mobile-close-file \{ display: grid; place-items: center; flex: 0 0 42px;/);
    assert.match(html,/Object\.prototype\.hasOwnProperty\.call\(row\.record,field\.name\)/);
    assert.match(html,/connect-src 'none'/);
  });
}
test('release documentation agrees with the app version and has unique release headings', () => {
  const tag = 'v' + require('../app.config.json').version;
  const read = file => fs.readFileSync(path.join(root, file), 'utf8');
  const spec = read('APP_SPEC.md');
  assert.equal(spec.match(/\*\*Version:\*\* (\S+)/)?.[1], tag);
  assert.equal(spec.match(/Non-goals for (\S+)/)?.[1], tag);
  for (const file of ['README.md', 'README.ja.md', 'THIRD_PARTY_NOTICES.md']) {
    assert.equal(read(file).match(/JSONL Viewer (v\d+\.\d+\.\d+)/)?.[1], tag, file);
  }
  for (const file of ['README.md', 'README.ja.md', 'CHANGELOG.md']) {
    const headings = Array.from(read(file).matchAll(/^## (v\d+\.\d+\.\d+)\b/gm), match => match[1]);
    assert.ok(headings.includes(tag), file + ' is missing ' + tag);
    assert.equal(new Set(headings).size, headings.length, file + ' has duplicate release headings');
  }
});
test('release requires a trusted main commit and isolates write permissions',()=>{
  const yaml=fs.readFileSync(path.join(root,'.github/workflows/release-on-merge.yml'),'utf8');
  assert.match(yaml,/push:\s*\n\s*branches:\s*\n\s*- main/);
  assert.match(yaml,/workflow_dispatch:/);
  assert.doesNotMatch(yaml,/pull_request_target:/);
  assert.match(yaml,/github\.ref == 'refs\/heads\/main'/);
  assert.match(yaml,/ref: \$\{\{ github\.sha \}\}/);
  assert.match(yaml,/MERGE_SHA: \$\{\{ github\.sha \}\}/);
  assert.match(yaml,/persist-credentials:\s*false/);
  assert.match(yaml,/permissions:\s*\n\s*contents:\s*read/);
  assert.match(yaml,/contents:\s*write/);
  assert.match(yaml,/scripts\/check-repository\.ps1/);
  assert.match(yaml,/scripts\/prepare-release-assets\.ps1/);
  assert.match(yaml,/git merge-base --is-ancestor/);
  assert.match(yaml,/git tag -a/);
  assert.match(yaml,/gh release create/);
  assert.match(yaml,/SHA256SUMS\.txt/);
  assert.match(yaml,/--verify-tag/);
});
test('preview cleanup uses trusted main and supports explicit closed PR cleanup',()=>{
  const yaml=fs.readFileSync(path.join(root,'.github/workflows/preview-cleanup.yml'),'utf8');
  const signal=fs.readFileSync(path.join(root,'.github/workflows/preview-closed.yml'),'utf8');
  assert.match(signal,/pull_request:\s*branches:/);
  assert.match(signal,/types:\s*\[closed\]/);
  assert.doesNotMatch(signal,/secrets\.|checkout@/);
  assert.match(yaml,/workflow_run:/);
  assert.match(yaml,/workflow_dispatch:/);
  assert.match(yaml,/pr_number:/);
  assert.doesNotMatch(yaml,/pull_request_target:/);
  assert.match(yaml,/ref: \$\{\{ github\.workflow_sha \}\}/);
  assert.match(yaml,/persist-credentials:\s*false/);
  assert.match(signal,/github\.event\.pull_request\.head\.repo\.full_name == github\.repository/);
});
