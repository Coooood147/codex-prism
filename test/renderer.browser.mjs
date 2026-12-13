/* Codex Prism · GPL-3.0-only · desktop renderer regressions.
 * Run with npm run test:renderer. Only this optional suite uses playwright-core.
 * It creates an isolated browser context, never connects to a Codex session. */
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { compileRuntimeBundle } from '../src/runtime/bundle-compiler.mjs';
import { normalizeConfig } from '../src/config/schema.mjs';

const { chromium } = createRequire(import.meta.url)('playwright-core');
const launch = process.env.PRISM_BROWSER_PATH
  ? { executablePath:process.env.PRISM_BROWSER_PATH } : { channel:'msedge' };
let browser;
before(async () => { browser = await chromium.launch({ ...launch, headless:true }); });
after(async () => { await browser?.close(); });

// The windows app paints a sibling behind main and two inset pseudo-elements
// on a wrapper outside the footer. A simple <main> fixture misses all three.
const html = `<!doctype html><html data-theme="dark" lang="zh-CN"><style>
  *{box-sizing:border-box} body,p{margin:0} body{font:14px/20px system-ui}
  [data-app-shell-frame]{display:flex;height:100vh;padding-top:36px}
  header{position:absolute;inset:0 0 auto;height:36px}
  [data-app-shell-surface-backing]{position:absolute;inset:36px 0 0 268px;background:#0e0e11}
  aside{width:268px} main{flex:1;position:relative;isolation:isolate}
  [data-app-shell-fade]{position:absolute;inset:46px 0 auto;height:40px;background:linear-gradient(#0e0e11,transparent)}
  .host-footer{position:absolute;inset:auto 0 0;pointer-events:none}
  .host-footer::before,.host-footer::after{content:"";position:absolute;inset:49px 16px 16px;background:linear-gradient(transparent,#0e0e11)}
  .host-footer::after{inset:auto 16px 0;height:16px;background:#0e0e11}
  [data-thread-scroll-footer]{position:relative;padding:0 16px 16px}
  [data-composer-surface-variant]{position:relative;pointer-events:auto;margin:auto;max-width:736px;min-height:98px;padding-top:12px}
  [data-composer-input-layout]{overflow:auto;padding:0 12px;max-height:72px}
  .ProseMirror{min-height:40px;outline:0;white-space:pre-wrap;overflow-wrap:anywhere}
</style><div id="root"><div data-app-shell-frame data-app-shell-page-surface="true">
  <header data-app-shell-titlebar></header><div data-app-shell-surface-backing></div>
  <aside data-app-shell-left-panel-appearance></aside><main data-app-shell-main-surface>
  <div data-app-shell-fade="true"></div><div data-app-action-timeline-scroll>
    <div class="host-footer"><div data-thread-scroll-footer><div data-thread-composer-backdrop>
      <div data-composer-placement="thread"><div data-composer-surface-variant="default">
        <div data-composer-input-layout><div class="ProseMirror" contenteditable="true"><p><br></p></div></div>
      </div></div>
    </div></div></div>
  </div></main></div></div></html>`;

async function fixture(t, settings={}) {
  const page = await browser.newPage({viewport:{width:1920,height:1032}});
  const errors = [];
  page.on('pageerror', err => errors.push(err.message));
  t.after(async () => { await page.close(); assert.deepEqual(errors,[]); });
  await page.setContent(html);
  const { script } = compileRuntimeBundle({ motionLevel:'ultra', mascot:{enabled:false}, ...settings });
  await page.evaluate(source => {
    window.__codexPrismHostCall = () => {};
    // Supply a synthetic renderer location to the unmodified production script.
    Function('location', source)({ protocol:'app:',host:'-',pathname:'/index.html',search:'' });
  }, script);
  await page.waitForSelector('#codex-prism-dock-host',{state:'attached',timeout:3000});
  return page;
}

const transparent = 'rgba(0, 0, 0, 0)';
test('wallpaper shows through the backing and the conversation, then restores the shell',async t => {
  const page = await fixture(t,{wallpaper:{enabled:true,scene:'aurora'}});
  await page.locator('.cp-wp-media').evaluate(img=>img.decode());
  // Compare rendered pixels to catch an opaque sibling even if the main
  // element's computed background looks correct.
  async function sample() {
    const png = await page.screenshot({clip:{x:0,y:495,width:1920,height:4}});
    return page.evaluate(async encoded => {
      const img = new Image();
      img.src='data:image/png;base64,'+encoded;
      await img.decode();
      const canvas=document.createElement('canvas');
      canvas.width=img.width;
      const ctx=canvas.getContext('2d');
      ctx.drawImage(img,0,0);
      return [125,780,1600].map(x=>[...ctx.getImageData(x,1,1,1).data].slice(0,3));
    },png.toString('base64'));
  }
  const painted=await sample();
  const paint = () => page.evaluate(() => {
    const style = sel => getComputedStyle(document.querySelector(sel));
    return [style('[data-app-shell-surface-backing]').backgroundColor,
      style('main').backgroundColor,style('[data-app-shell-fade]').backgroundImage];
  });
  const [back,main,fade] = await paint();
  assert.equal(back,transparent);
  assert.doesNotMatch(main,/^rgb\(/);
  assert.doesNotMatch(fade,/\brgb\(/);
  await page.evaluate(cfg=>window.__codexPrismApplyHostState(cfg,false),normalizeConfig({mascot:{enabled:false}}));
  assert.equal((await paint())[0],'rgb(14, 14, 17)');
  assert.equal(await page.locator('#codex-prism-wallpaper-layer').count(),0);
  const plain=await sample();
  painted.forEach((sample,i)=>{
    const delta=sample.reduce((sum,channel,k)=>sum+Math.abs(channel-plain[i][k]),0);
    assert.ok(delta>10,'no scene behind sample '+i);
  });
});

test('composer glow has no opaque inset strips across window sizes',async t => {
  const page = await fixture(t);
  for (const width of [1920,1081]) {
    await page.setViewportSize({width,height:800});
    const layers = await page.locator('.host-footer').evaluate(footer =>
      ['::before','::after'].map(pseudo=>{
        const cs=getComputedStyle(footer,pseudo);
        return [cs.content,cs.left,cs.right,cs.backgroundColor,cs.backgroundImage];
      }));
    for (const [content,left,right,color,image] of layers) {
      if (content==='none' || content==='normal') continue;
      assert.deepEqual([left,right],['0px','0px']);
      assert.equal(color,transparent);
      assert.doesNotMatch(image,/\brgb\(/);
    }
  }
});

async function editor(t) {
  const page=await fixture(t,{intensity:0});
  await page.locator('.ProseMirror').focus();
  await page.waitForSelector('[data-codex-prism-caret-visible]',{timeout:2500});
  return page;
}
async function caret(page) {
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
  return page.evaluate(()=>{
    const node=document.querySelector('[data-codex-prism-caret-visible]');
    const pos=getSelection().getRangeAt(0).getBoundingClientRect();
    return { visible:!!node, native:getComputedStyle(document.querySelector('.ProseMirror p')).caretColor,
      x:node?.getBoundingClientRect().left, target:pos.left, y:node?.getBoundingClientRect().top };
  });
}
test('Chinese composition keeps one moving caret, commits in place and respects selection',async t => {
  const page=await editor(t);
  const ime=await page.context().newCDPSession(page);
  await page.keyboard.type('abc');
  for (const text of ['n','ni','nihao']) {
    await ime.send('Input.imeSetComposition',{text,selectionStart:text.length,selectionEnd:text.length});
    const state=await caret(page);
    assert.equal(state.visible,true,'lost the Prism caret while composing '+text);
    assert.equal(state.native,transparent);
  }
  await ime.send('Input.insertText',{text:'你好'});
  await page.waitForTimeout(210);
  const end=await caret(page);
  assert.equal(await page.locator('.ProseMirror').textContent(),'abc你好');
  assert.ok(Math.abs(end.target-end.x)<1.5);
  await page.keyboard.press('Shift+ArrowLeft');
  assert.equal((await caret(page)).visible,false);
  await page.keyboard.press('ArrowRight');
  assert.equal((await caret(page)).visible,true);
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.waitForSelector('.cp-smooth-caret',{state:'detached',timeout:2000});
  assert.notEqual((await caret(page)).native,transparent);
});

test('hard line break and empty paragraph do not lose the caret',async t => {
  const page=await editor(t);
  await page.keyboard.type('text');
  const start=await caret(page);
  await page.keyboard.press('Shift+Enter');
  const next=await caret(page);
  assert.equal(next.visible,true);
  assert.ok(next.y>start.y+12);
  await page.keyboard.press('Control+a');
  await page.keyboard.press('Backspace');
  assert.equal((await caret(page)).visible,true);
});

test('continuous typing animates horizontally and stays aligned after a multiline scroll',async t => {
  const page=await editor(t);
  await page.keyboard.type('alpha');
  await page.waitForTimeout(220);
  await page.evaluate(()=>{
    window.motionSeen = false;
    document.addEventListener('transitionrun',ev=>{
      if (ev.target.matches('.cp-smooth-caret') && ev.propertyName==='transform') window.motionSeen=true;
    });
  });
  await page.keyboard.type('beta');
  await page.waitForFunction(()=>window.motionSeen,null,{timeout:2000});
  await page.keyboard.insertText(('\n测试换行').repeat(10));
  await page.keyboard.type('xy');
  await page.waitForTimeout(200);
  const pos=await page.evaluate(()=>{
    const r=document.querySelector('[data-codex-prism-caret-visible]').getBoundingClientRect();
    const line=getSelection().getRangeAt(0).getBoundingClientRect();
    const parent=document.querySelector('[data-composer-input-layout]');
    return {dy:Math.abs(r.y-line.y),dx:Math.abs(r.x-line.x),scroll:parent.scrollTop};
  });
  assert.ok(pos.scroll>0);
  assert.ok(pos.dx<1.5 && pos.dy<1.5,JSON.stringify(pos));
});
