/* Use an isolated personal copy. No external writes. */
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const url=process.argv[2]||'http://127.0.0.1:8078/';
(async()=>{
  const browser=await chromium.launch({
    executablePath:process.env.CHROMIUM_EXECUTABLE||'/usr/bin/chromium',
    proxy:url.startsWith('https:')&&process.env.HTTPS_PROXY?{server:process.env.HTTPS_PROXY}:undefined
  });
  try {
    const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
    page.setDefaultTimeout(60000);
    const errors=[];
    page.on('pageerror',err=>errors.push(err.message));
    const tap=selector=>page.locator(selector).tap();
    await page.goto(url,{waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>window.AstravaNext&&document.querySelectorAll('.card').length===79);
    assert.equal(await page.locator('.release-version b').textContent(),'V5.4.0');
    await tap('#watchTimeOpen');
    await tap('#watchTimeOwn');
    await page.waitForFunction(()=>!document.body.classList.contains('read-only'));
    await tap('#watchTimeOpen');
    await tap('[data-time-uid="80"]');
    const add=async(day,label)=>{
      await tap('#fWatchedAdd');
      const row=page.locator('#fWatchedList .wrow').last();
      await row.locator('.wrewatch').check();
      await row.locator('.wdate').fill(day+'.01.2027');
      await row.locator('.wlabel').fill(label);
      return row;
    };
    const first=await add('01','7/74');
    assert.equal(await first.locator('.wtime-episodes').inputValue(),'7');
    const second=await add('02','13/74');
    assert.equal(await second.locator('.wtime-episodes').inputValue(),'6');
    assert.match(await second.locator('.wtime-result').first().textContent(),/2 часа 24 минуты/);
    if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+'/progress.png'});
    await second.locator('.wtime-episode-minutes').fill('21');
    assert.equal(await second.locator('.wauto').isChecked(),false);
    await tap('#mSave');
    await page.waitForFunction(()=>findItem(80).item.watched.length===15);
    assert.equal(await page.evaluate(()=>collectionWatchTime(state).minutes),50333+168+126);
    assert.deepEqual(errors,[]);
    console.log('PASS mobile progress, repeat viewings, manual override and total');
  } finally {await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
