/* node tools/test/openings.browser.cjs [URL] [path/to/music.astrava] */
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const url=process.argv[2]||'http://127.0.0.1:8078/';
const pack=process.argv[3];
(async()=>{
  const browser=await chromium.launch({
    executablePath:process.env.CHROMIUM_EXECUTABLE||'/usr/bin/chromium',
    proxy:process.env.HTTPS_PROXY?{server:process.env.HTTPS_PROXY,bypass:'127.0.0.1,localhost'}:undefined
  });
  try {
    const page=await browser.newPage({viewport:{width:1366,height:850},reducedMotion:'reduce'});
    const errors=[];
    page.on('pageerror',err=>errors.push(err.message));
    page.setDefaultTimeout(60000);
    const tracks=page.locator('[data-custom-track^="opening:"]');
    async function open(){
      await page.goto(url,{waitUntil:'domcontentloaded'});
      await page.waitForFunction(()=>window.AstravaNext&&document.querySelectorAll('.card').length===79);
      await page.locator('#asOpen').click();
      await page.locator('[data-anext-open-settings]').click();
      await tracks.first().waitFor();
      assert.equal(await tracks.count(),3);
    }
    async function check(offline){
      for(const index of [0,1,2]){
        const button=tracks.nth(index);
        const id=await button.getAttribute('data-custom-track');
        if(!await page.evaluate(id=>AstravaNext.audio.enabled&&AstravaNext.audio.customActiveId===id,id)) await button.click();
        await page.waitForFunction(({id,offline})=>{
          const audio=AstravaNext.audio, el=audio.mediaEl;
          return audio.customActiveId===id && el && !el.paused && el.currentTime>.25 &&
            el.duration>88 && el.duration<92 && el.src.startsWith(offline?'blob:':'https://v.animethemes.moe/');
        },{id,offline});
        console.log('PASS',id,offline?'offline':'stream');
      }
      await page.locator('[data-custom-play]').click();
      await page.waitForFunction(()=>AstravaNext.audio.mediaEl.paused);
    }
    await open();
    await check(false);
    if(pack){
      await page.locator('[data-custom-file]').setInputFiles(pack);
      await page.waitForFunction(()=>AstravaNext.audio.customTracks.filter(t=>t.blob).length===3);
      await tracks.first().scrollIntoViewIfNeeded();
      if(process.env.SHOTS)await page.screenshot({path:path.join(process.env.SHOTS,'openings.png')});
      await open();
      await page.context().setOffline(true);
      await check(true);
    }
    assert.deepEqual(errors,[]);
  } finally {await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
