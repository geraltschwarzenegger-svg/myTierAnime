/* node tools/test/persistence.browser.cjs [--live] — temporary browser profiles only. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {chromium} = require('playwright');

const root = path.resolve(__dirname, '../..');
const base = 'https://geraltschwarzenegger-svg.github.io/myTierAnime/';
const live = process.argv.includes('--live');
const key = 'anime-tierlist-v2';
const published = JSON.parse(fs.readFileSync(path.join(root, 'data.json')));
const items = state => state.tiers.flatMap(t => t.items);
const title = (state, uid) => items(state).find(i => i.uid === uid);
const older = structuredClone(published);
older.savedAt = '2026-12-02T11:01:43.906Z';
delete older.state.watchRelease;
for (const tier of older.state.tiers) tier.items = tier.items.filter(i => i.uid < 80);
older.state.nextUid = 80;
assert.equal(items(older.state).length, 77);
const before = title(older.state, 44);
before.fav = true;
before.reaction = 'heart';
before.cover = 'https://example.org/custom.webp';
before.watched[0].duration = {basis:'manual', mode:'total', minutes:123};
older.state.tiers[0].label = 'Мои любимые';

(async () => {
  const b = await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE || '/usr/bin/chromium', args:['--no-sandbox','--disable-gpu']});
  try {
    const c = await b.newContext({serviceWorkers:'block', reducedMotion:'reduce'});
    const errors = [];
    const p = await c.newPage();
    p.setDefaultTimeout(90000);
    p.on('pageerror', e => errors.push(e.message));
    await p.route('**/*', async route => {
      const url = route.request().url();
      if (["image","media","font"].includes(route.request().resourceType())) return route.abort();
      if (!url.startsWith(base)) return route.abort();
      if (live) return route.continue();
      const file = decodeURIComponent(new URL(url).pathname.slice(new URL(base).pathname.length)) || 'index.html';
      assert.ok(!file.split('/').includes('..'));
      const target = file === 'index.html' && process.env.ASTRAVA_TEST_HTML || path.join(root, file);
      return fs.existsSync(target) ? route.fulfill({path:target}) : route.fulfill({status:404});
    });
    await p.goto(base, {waitUntil:'domcontentloaded'});
    await p.waitForFunction(() => readOnly && published?.count === 81);
    const open = async (env, personal) => {
      await p.evaluate(async ({env, key, personal}) => {
        await idb.set('state', JSON.stringify(env));
        localStorage.setItem(key, JSON.stringify(env));
        localStorage.setItem(key + ':personal', personal ? '1' : '0');
        localStorage.setItem(key + ':viewings-2026-12-02', '1');
      }, {env, key, personal});
      await p.reload({waitUntil:'domcontentloaded'});
      await p.waitForFunction(() => published?.count === 81);
      await p.waitForLoadState('load');
    };

    await open(older, true);
    await p.waitForFunction(() => findItem(80)?.item.watched.length === 13);
    const migrated = await p.evaluate(async () => {
      await flushMirrors();
      return {state, local:readLS().state, mirror:readEnvelope(await idb.get('state')).state};
    });
    for (const copy of Object.values(migrated)) {
      assert.equal(items(copy).length, 81);
      assert.equal(copy.nextUid, 84);
      assert.deepEqual(title(copy, 44), before);
      assert.equal(copy.tiers[0].label, 'Мои любимые');
      for (const uid of [80,81,82,83]) assert.deepEqual(title(copy, uid).watched, title(published.state, uid).watched);
    }
    await p.locator('#historyBtn').click();
    await p.locator('#historyDatedTab').click();
    assert.equal(await p.locator('.history-entry[data-uid="80"]').count(), 13);
    assert.equal(await p.locator('.history-entry[data-uid="81"] [datetime="2026-06-15"]').count(), 1);
    // User deletions following an upgrade remain deleted.
    await p.evaluate(async () => {findItem(80).item.watched.pop();save();await flushMirrors();});
    await p.reload({waitUntil:'load'});
    await p.waitForFunction(() => published?.count === 81);
    assert.equal(await p.evaluate(() => findItem(80).item.watched.length), 12);

    // Switch from public view to a newer edited local copy with both new IDs occupied.
    const edited = structuredClone(older);
    edited.savedAt = '2026-12-30T00:00:00.000Z';
    const manual = {date:'10.12.2026', label:'Моя запись', duration:{mode:'total',basis:'manual',minutes:127}};
    edited.state.tiers[2].items.push(
      {uid:80,name:'Моё аниме',watched:[]},
      {uid:81,name:'Монстр',watched:[manual],cover:'https://example.org/monster.webp'}
    );
    edited.state.nextUid = 82;
    await open(edited, false);
    assert.equal(await p.evaluate(() => readLS().state.nextUid), 82);
    const copy = await p.evaluate(async () => {await openPersonalCollection();await flushMirrors();return readLS().state;});
    assert.equal(items(copy).length, 82);
    assert.equal(title(copy,80).name, 'Моё аниме');
    assert.equal(title(copy,81).watched.length, 13);
    assert.deepEqual(title(copy,81).watched[0], manual);
    assert.equal(title(copy,81).cover, 'https://example.org/monster.webp');
    assert.equal(title(copy,84).name, 'Повелитель');
    assert.equal(copy.nextUid, 85);

    // A copy updated on 24 December may have personal edits and an intentional deletion.
    const lastRelease = structuredClone(published);
    lastRelease.state.watchRelease = '2026-12-24';
    for(const tier of lastRelease.state.tiers) tier.items = tier.items.filter(i=>i.uid<82);
    title(lastRelease.state,80).watched.pop();
    lastRelease.state.nextUid=82;
    await open(lastRelease,true);
    await p.waitForFunction(()=>findItem(83)?.item.watched.length===3);
    const latest=await p.evaluate(()=>readLS().state);
    assert.equal(title(latest,80).watched.length,12);
    assert.equal(latest.watchRelease,'2026-12-28');
    for(const uid of [82,83]) assert.deepEqual(title(latest,uid).watched,title(published.state,uid).watched);

    const unrelated = structuredClone(older);
    unrelated.state.tiers.forEach(t => t.items.splice(1));
    await open(unrelated, true);
    assert.equal(await p.evaluate(() => itemCount(state)), items(unrelated.state).length);
    assert.deepEqual(errors, []);
    console.log('PASS updated localStorage and IndexedDB, calendar history, custom edits, deletion, UID collisions, unrelated list.');
  } finally { await b.close(); }
})().catch(err => {console.error(err);process.exitCode = 1;});
