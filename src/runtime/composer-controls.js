/* Codex Prism · GPL-3.0-only · 2026-12-14 · Modified 2026-12-18
 * Keep native editing, removal, slider and model actions. Observe only the
 * visible composer and the tooltip that its context gauge actually describes. */
const menuTrigger='[aria-haspopup="menu"],[aria-haspopup="listbox"],[data-selected-reasoning-effort],[data-composer-navigation-target="reasoning"]';
const menuSurface='[data-radix-popper-content-wrapper],[role="menu"],[role="listbox"],[role="tooltip"],[data-model-picker-view]';
const menuTarget=menuTrigger+','+menuSurface+',[data-model-picker-view-toggle],[data-cp-context]';
// Only consume usage counters already delivered to this window. Do not read
// transcripts or request session history. No timer, network, or host writes.
function mountUsageCapsule(schedule) {
  let box, bar, fields, anchor, listener=false, flags='', sample=null, owner=null, renderMeter=null;
  // Last known values per thread survive turn starts, thread switches and
  // deep sleep; fresh reports only ever replace them.
  const history=new Map();
  function remember(key,value){
    if(!key)return;
    history.delete(key);history.set(key,value);
    if(history.size>256)history.delete(history.keys().next().value);
  }
  function visibleTurnKey(){
    if(!box)return '';
    const page=currentPage();
    if(!page||inactiveSurface(box))return '';
    const nodes=page.querySelectorAll(taskKeyNode);
    for(let i=nodes.length-1;i>=0;i--){
      if(inactiveSurface(nodes[i]))continue;
      const key=taskKey(nodes[i]);
      if(key)return key;
    }
    return '';
  }
  function savedUsage(){
    if(!box)return null;
    const row=selectedTaskRow(box);
    const saved=row?history.get(rowThread(row)):null;
    if(!saved)return null;
    // The sidebar can still mark A selected while thread B is rendered. Short
    // turn ids can repeat across chats, so only a visible UUID turn can
    // confirm that the composer belongs to the retained thread.
    const key=visibleTurnKey();
    return taskUUID(key)&&saved.turn===key?saved:null;
  }
  const keepCache=(fresh,prior)=>fresh?.rate!=null?fresh:(prior??fresh??null);
  const size=new ResizeObserver(schedule);
  const identity=new MutationObserver(()=>{
    if(owner && !owns(owner)){reset();schedule();}
  });
  function reset(){
    closeDetails();
    identity.disconnect();
    sample=owner=null;
    // Never keep another thread's counters visible while layout is deferred.
    for(const field of [fields?.cache,fields?.speed]){
      if(field && field.textContent!=='—')field.textContent='—';
    }
  }
  const currentPage=()=>taskPage(box,box?.closest('main') || box?.parentElement);
  function owns(ref){
    if(!ref.node.isConnected || ref.page!==currentPage() || inactiveSurface(ref.node))return false;
    if(ref.key)return ref.page.contains(ref.node) && taskKey(ref.node)===ref.key;
    return ref.node.matches(taskRow) && rowThread(ref.node)===ref.thread;
  }
  function resolve(host,id,turn){
    const page=currentPage();
    if(!page || inactiveSurface(box))return null;
    // The sidebar can still select A when B is already on screen. A visible
    // turn wins. Never accept a row-only match against contradictory evidence.
    const nodes=page.querySelectorAll(taskKeyNode);
    const thread=taskThread(host,id);
    for(let i=nodes.length-1;i>=0;i--){
      const node=nodes[i];
      if(inactiveSurface(node))continue;
      if(taskKey(node)!==turn)return null;
      if(!taskUUID(turn)){
        const selected=rowThread(selectedTaskRow(box));
        if(selected && selected!==thread)return null;
      }
      return {page,node,key:turn,thread};
    }
    const row=selectedTaskRow(box);
    return row && rowThread(row)===thread ? {page,node:row,thread} : null;
  }
  function cacheData(counts){
    if(!config.cacheHitRate)return null;
    const input=counts?.inputTokens, cached=counts?.cachedInputTokens;
    if(!Number.isSafeInteger(input) || !Number.isSafeInteger(cached) || cached<0 || cached>input)return null;
    return {input,cached,rate:input>0?cached/input*100:null};
  }
  const format=v=>v==null?'—':Math.round(v*10)/10+'%';
  let details=null;
  function closeDetails(){
    if(!details)return;
    details.trigger.removeAttribute('aria-describedby');
    details.panel.remove();
    details=null;
    win.removeEventListener('keydown',dismiss,true);
    win.removeEventListener('resize',positionDetails);
    win.removeEventListener('blur',closeDetails);
    box?.removeEventListener('scroll',closeDetails);
  }
  function dismiss(ev){
    if(ev.key==='Escape' && !ev.isComposing){
      ev.preventDefault();ev.stopPropagation();closeDetails();
    }
  }
  function positionDetails(){
    if(!details)return;
    const {trigger,panel}=details;
    const r=trigger.getBoundingClientRect();
    if(!r.width || !r.height)return closeDetails();
    const w=panel.offsetWidth, h=panel.offsetHeight;
    const bounds=box.getBoundingClientRect();
    const start=bounds.width>=w?Math.max(8,bounds.left):8;
    const end=bounds.width>=w?Math.min(innerWidth-8,bounds.right):innerWidth-8;
    // In row mode leave the whole native toolbar accessible above the strip.
    const toolbar=bar.dataset.cpStats==='row' && anchor?.getBoundingClientRect();
    const top=toolbar?.height?Math.min(r.top,toolbar.top-8):r.top;
    const above=top>=h+16 || top>innerHeight-r.bottom;
    panel.dataset.side=above?'top':'bottom';
    panel.style.left=Math.max(start,Math.min(r.left+(r.width-w)/2,end-w))+'px';
    panel.style.top=Math.max(8,Math.min(above?top-h-8:r.bottom+8,innerHeight-h-8))+'px';
  }
  function updateDetails(){
    if(!details)return;
    const saved=sample?null:savedUsage();
    for(const [scope,row] of Object.entries(details.rows)){
      const data=sample?.[scope] ?? saved?.[scope];
      row.value.textContent=format(data?.rate);
      row.tokens.textContent=data ? data.cached.toLocaleString('en-US')+' / '+data.input.toLocaleString('en-US') : '— / —';
      row.fill.style.width=(data?.rate??0)+'%';
      setAttr(row.item,'data-current',config.cacheScope===scope?'true':null);
    }
    positionDetails();
  }
  function bindDetails(trigger){
    trigger.tabIndex=0;
    const leave=ev=>{
      if(!details || trigger.matches(':focus-visible'))return;
      const next=ev.relatedTarget;
      if(!(next instanceof Node) || (!details.panel.contains(next) && !trigger.contains(next)))closeDetails();
    };
    function show(){
      if(details || disposed || !trigger.isConnected)return;
      const panel=el('div','cp-cache-details',el('div','cp-cache-heading',
        el('strong','',text('缓存命中率','Cache hit rate')),
        el('span','',text('已缓存 / 总输入 · token','Cached / input · tokens'))));
      panel.id='codex-prism-cache-details';
      panel.setAttribute('role','tooltip');
      const rows={};
      for(const [scope,label] of [['session',text('会话累计','Session')],['request',text('本次请求','Latest request')]]){
        const value=el('strong'), tokens=el('span','cp-cache-tokens'), fill=el('i');
        const item=el('div','cp-cache-line',el('span','',label),value,tokens,el('span','cp-cache-track',fill));
        rows[scope]={item,value,tokens,fill};
        panel.append(item);
      }
      details={trigger,panel,rows};
      doc.body.append(panel);
      trigger.setAttribute('aria-describedby',panel.id);
      panel.onpointerleave=leave;
      win.addEventListener('keydown',dismiss,true);
      win.addEventListener('resize',positionDetails);
      win.addEventListener('blur',closeDetails);
      box.addEventListener('scroll',closeDetails,{passive:true});
      updateDetails();
    }
    trigger.onpointerenter=trigger.onfocus=show;
    trigger.onpointerleave=leave;
    trigger.onblur=closeDetails;
  }
  function onUsage(event){
    const msg=event.data;
    if(msg?.type!=='mcp-notification' || (msg.method!=='thread/tokenUsage/updated' && msg.method!=='turn/started'))return;
    if(event.source!==win || event.origin!==win.location.origin || doc.hidden ||
       !box?.isConnected || disposed || !config.enabled)return;
    const {threadId:id,turnId,turn,tokenUsage}=msg.params||{};
    const key=turnId || turn?.id;
    if(![id,key].every(s=>typeof s==='string' && /^[\w-]{1,100}$/.test(s)))return;
    if(msg.method==='turn/started' && sample?.thread===id && owner?.thread===taskThread(msg.hostId,id) && owns(owner)){
      // The session survives a new turn. Its request and timing baseline do not.
      const thread=taskThread(msg.hostId,id), saved=history.get(thread);
      const nextSession=keepCache(sample.session,saved?.session), nextRequest=keepCache(null,saved?.request);
      const nextSpeed=saved?.speed??sample.speed??null, nextContext=sample.context??saved?.context??null;
      sample={thread:id,turn:key,session:nextSession,request:nextRequest,total:null,speed:nextSpeed,context:nextContext};
      if(thread)remember(thread,{turn:key,session:nextSession,request:nextRequest,speed:nextSpeed,context:nextContext});
      schedule();return;
    }
    const ref=resolve(msg.hostId,id,key);
    if(!ref)return;
    if(msg.method==='turn/started'){
      reset();
      const thread=taskThread(msg.hostId,id), saved=history.get(thread);
      if(thread && saved)remember(thread,{...saved,turn:key});
      schedule();return;
    }
    // The host supplies an inclusive cumulative total. Never add snapshots
    // or average percentages across requests of different sizes.
    const session=cacheData(tokenUsage?.total), request=cacheData(tokenUsage?.last);
    const total=tokenUsage?.total?.outputTokens;
    const count=v=>Number.isSafeInteger(v) && v>=0;
    // The native context ring may be turned off; derive the same percentage
    // from the latest request's token usage and the reported context window.
    let context=null;
    const window=tokenUsage?.modelContextWindow;
    const last=tokenUsage?.last;
    const used=count(last?.totalTokens) ? last.totalTokens :
      count(last?.inputTokens) && count(last?.outputTokens) ? last.inputTokens+last.outputTokens : null;
    if(count(window) && window>0 && count(used)) context=Math.min(100,used/window*100);
    let at=performance.now();
    const prev=sample?.turn===key && sample.thread===id ? sample : null;
    let speed=null;
    if(config.outputTps && count(total) && count(prev?.total)){
      const elapsed=at-prev.at;
      // A cache-only update must not restart the output timer.
      if(total===prev.total){at=prev.at;speed=prev.speed;}
      // Bursts during reconnect are not meaningful timing samples.
      if(total>prev.total && elapsed>=250)speed=(total-prev.total)*1000/elapsed;
    }
    if(owner?.node!==ref.node){
      identity.disconnect();
      identity.observe(ref.node,{attributes:true,attributeFilter:['data-app-action-sidebar-thread-id',
          'data-app-action-sidebar-thread-selected','data-app-action-sidebar-thread-host-id','data-content-search-turn-key','data-turn-id']});
    }
    owner=ref;
    const thread=taskThread(msg.hostId,id), saved=history.get(thread);
    const nextSession=keepCache(session,saved?.session), nextRequest=keepCache(request,saved?.request);
    const nextSpeed=speed??saved?.speed??null, nextContext=context??saved?.context??null;
    remember(thread,{turn:key,session:nextSession,request:nextRequest,speed:nextSpeed,context:nextContext});
    sample={thread:id,turn:key,session:nextSession,request:nextRequest,speed:nextSpeed,total:config.outputTps?total:null,at,context:nextContext};
    schedule();
  }
  function unmount(){
    closeDetails();
    size.disconnect();
    bar?.remove();
    bar=fields=anchor=renderMeter=null;
  }
  function visibility(){
    if(doc.hidden)reset();
    else schedule();
  }
  function release(){
    if(listener)win.removeEventListener('message',onUsage);
    doc.removeEventListener('visibilitychange',visibility);
    listener=false;
    reset();unmount();box=null;flags='';
  }
  function apply(next){
    const options=[config.contextCapsule,config.cacheHitRate,config.cacheScope,config.outputTps,config.language,de.lang].join('/');
    if(box===next && flags===options){
      if(owner && !owns(owner)){reset();schedule();}
      return;
    }
    if(box!==next)release();
    else unmount();
    box=next;flags=options;
    if(!box)return;
    if(!config.outputTps && sample){sample.total=null;sample.speed=null;}
    if(!config.cacheHitRate && sample)sample.session=sample.request=null;
    const needed=config.cacheHitRate || config.outputTps || config.contextCapsule;
    if(needed!==listener){
      listener=needed;
      if(needed){
        win.addEventListener('message',onUsage);
        doc.addEventListener('visibilitychange',visibility);
      }else{
        win.removeEventListener('message',onUsage);
        doc.removeEventListener('visibilitychange',visibility);
        reset();
      }
    }
    schedule();
  }
  function build(){
    fields={};
    bar=el('span','cp-usage');
    bar.setAttribute('role','group');
    bar.setAttribute('aria-label',text('对话用量','Conversation usage'));
    const add=(name,label,hint,suffix=false)=>{
      const value=el('b','', '—');
      const caption=el('span','',label);
      const part=el('span','cp-usage-'+name,...(suffix?[value,caption]:[caption,value]));
      if(name==='cache')bindDetails(part);
      else part.title=hint;
      fields[name]=value;
      bar.append(part);
      return part;
    };
    if(config.cacheHitRate)add('cache',text('缓存','Cache'));
    if(config.outputTps)add('speed','TPS',text(
      '最近两次用量回报之间的平均输出速度，含等待时间','Output tokens per second between the latest two reports, including waits'),true);
    if(config.contextCapsule){
      const chip=add('context',text('上下文','Context'),text('当前上下文用量','Current context usage'));
      // Keep the native details tooltip reachable while its ring is hidden.
      const relay=(type,extra={})=>{
        const el=renderMeter;if(!el)return;
        const r=el.getBoundingClientRect();
        el.dispatchEvent(new PointerEvent(type,{bubbles:true,cancelable:true,pointerType:'mouse',
          clientX:r.x+r.width/2,clientY:r.y+r.height/2,...extra}));
      };
      chip.addEventListener('pointerenter',()=>{relay('pointerover');relay('pointermove');});
      chip.addEventListener('pointerleave',()=>{relay('pointerout',{relatedTarget:null});relay('pointerleave',{relatedTarget:null});});
    }
    box.append(bar);
    size.observe(bar);
  }
  function render(meter,model,percent,band){
    if(!box || !(config.contextCapsule || config.cacheHitRate || config.outputTps))return;
    if(!meter && ((!model && !sample) || !box.closest('[data-composer-placement="thread"],[data-thread-scroll-footer],[data-thread-find-composer]'))){
      unmount();return;
    }
    if(owner && !owns(owner))reset();
    if(!bar?.isConnected){unmount();build();}
    renderMeter=meter||null;
    const put=(field,value)=>{
      if(field && field.textContent!==value)field.textContent=value;
    };
    const saved=sample?null:savedUsage();
    put(fields.context,format(percent));
    put(fields.cache,format((sample?.[config.cacheScope] ?? saved?.[config.cacheScope])?.rate));
    const rate=sample?.speed ?? saved?.speed ?? null;
    put(fields.speed,rate==null?'—':rate<0.1?'<0.1':rate.toFixed(rate<100?1:0));
    setAttr(bar,'data-cp-band',band);
    if(fields.context)bar.style.setProperty('--cp-pct',(percent??0)+'%');
    const target=meter || model;
    if(anchor!==target){
      if(anchor)size.unobserve(anchor);
      anchor=target;
      if(target)size.observe(target);
    }
    // Use the free gap before the native controls. Never change their widths,
    // reparent the ring or intercept its tooltip. Narrow boxes get a new row.
    const slot=anchor?.getBoundingClientRect();
    const rect=box.getBoundingClientRect();
    let inline=false;
    if(slot?.width && slot.height && getComputedStyle(box).position!=='static'){
      const y=slot.top+slot.height/2;
      const left=slot.left-9-bar.offsetWidth;
      inline=left>rect.left+9 && y>rect.top+11 && y<rect.bottom-11;
      if(inline)for(const item of box.querySelectorAll('button,[role="button"],[data-composer-leading-controls]')){
        const r=item.getBoundingClientRect();
        if(r.width && r.right>left-6 && r.left<slot.left && r.bottom>y-11 && r.top<y+11){
          inline=false;break;
        }
      }
      if(inline){
        bar.style.left=slot.left-rect.left-box.clientLeft-9+'px';
        bar.style.top=y-rect.top-box.clientTop+box.scrollTop+'px';
      }
    }
    setAttr(bar,'data-cp-stats',inline?'inline':'row');
    updateDetails();
  }
  return {apply,render,release,context:()=>{
    const key=visibleTurnKey();
    if(Number.isFinite(sample?.context)&&taskUUID(key)&&sample.turn===key)return sample.context;
    const saved=savedUsage();
    return Number.isFinite(saved?.context)?saved.context:null;
  }};
}

function mountComposerControls(onPicker) {
  const usageBar=mountUsageCapsule(schedule);
  let expanded=false, held=false, pending=false;
  let box, meter, tip, strip, frame=0, railDirty=false;
  const traySel='[data-composer-attachments]';
  const tileSel='[class~="group/composer-attachment"],[data-composer-attachment],.composer-attachment-surface';
  const controls='[data-composer-trailing-controls],'+menuTrigger;
  const removeSel=':is(button,[role="button"]):is([aria-label*="移除"],[aria-label*="删除"],[aria-label*="刪除"],[aria-label*="Remove" i],[aria-label*="Delete" i],[title^="移除"],[title^="删除"],[title^="Remove" i],[data-attachment-remove],[data-testid*="remove-attachment"])';
  const marked=new Set();
  const resize=new ResizeObserver(()=>{railDirty=true;schedule();});
  const changes=new MutationObserver(events=>{
    for(const ev of events) {
      if (ev.target.closest?.('.ProseMirror,.cp-rig-mascot-actor,.cp-usage')) continue;
      const nodes=[...ev.addedNodes,...ev.removedNodes];
      const affects=selector=>ev.target.closest?.(selector) ||
        nodes.some(n=>n.nodeType===1 && (n.matches(selector)||n.querySelector(selector)));
      if (affects(traySel)) {railDirty=true;schedule();}
      else if(ev.target===meter || affects(controls)) schedule();
    }
  });
  function schedule(){
    if(held){pending=true;return;}
    if(box && !frame && !disposed) frame=requestAnimationFrame(update);
  }
  function scrollHold(value){
    held=value;
    if(held && frame){
      cancelAnimationFrame(frame);frame=0;pending=true;
    }else if(!held && pending){
      pending=false;schedule();
    }
  }
  function unmarkTip(){
    tip?.removeAttribute('data-cp-context-panel');
    tip?.style.removeProperty('--cp-usage');
    tip=null;
  }
  function gauge() {
    const model=box.querySelector('[data-selected-reasoning-effort],[data-composer-navigation-target="reasoning"]');
    const trigger=model?.parentElement?.querySelector('span[aria-label]:has(svg circle[stroke-dasharray])') ||
      box.querySelector('[aria-label^="上下文用量"],[aria-label^="Context usage" i],[data-context-usage]');
    if (meter!==trigger) {
      meter?.removeAttribute('data-cp-context');
      meter?.removeAttribute('data-cp-context-source');
      meter=trigger;
    }
    const label=meter?.getAttribute('aria-label') || '';
    const percentage=label.match(/(\d{1,3}(?:[.,]\d+)?)\s*[%％]/);
    let usage=percentage ? Math.min(100,Number(percentage[1].replace(',','.'))) : null;
    if(usage==null) usage=usageBar.context();
    const band=usage>=92?'high':usage>=80?'near':'normal';
    if (meter) {
      setAttr(meter,'data-cp-context',band);
      setAttr(meter,'data-cp-context-source',config.contextCapsule?'prism':null);
    }
    usageBar.render(meter,model,usage,band);
    const current=usage==null || !meter ? null : (meter.getAttribute('aria-describedby')||'').split(/\s+/).filter(Boolean)
      .map(id=>doc.getElementById(id)).find(n=>n?.matches('[role="tooltip"]:not([hidden])')) || null;
    // Read expansion from the current box so dismissed or replaced triggers
    // (including keyboard-opened permissions) cannot leave the optics on hold.
    // Descriptions may persist after hover. Only expanded menus warrant
    // a sustained hold. Tooltip changes get the short transition budget.
    const open=!!box.querySelector(':is('+menuTrigger+')[aria-expanded="true"]');
    if (open!==expanded || tip!==current) {expanded=open;onPicker(open);}
    if (tip!==current) { unmarkTip(); tip=current; }
    if (!tip) return;
    setAttr(tip,'data-cp-context-panel',band);
    tip.style.setProperty('--cp-usage',usage+'%');
  }

  function mark(el,attr){
    marked.add(el);
    setAttr(el,'data-cp-'+attr,'');
  }
  function clearRail(){
    for(const el of marked) {
      for(const key of ['rail','tile','thumb','remove','remove-wrap']) el.removeAttribute('data-cp-'+key);
      el.style.removeProperty('--cp-thumb-size');
    }
    marked.clear();
  }
  function reveal(tile){
    if(!strip || !tile || strip.scrollWidth<=strip.clientWidth) return;
    const outer=strip.getBoundingClientRect(), inner=tile.getBoundingClientRect();
    const shift=inner.right>outer.right-9 ? inner.right-outer.right+10 :
      inner.left<outer.left+9 ? inner.left-outer.left-10 : 0;
    if (Math.abs(shift)>1) strip.scrollBy({left:shift,behavior:'instant'});
  }
  function rail() {
    const tray=box.querySelector(traySel);
    const nodes=tray?[...tray.querySelectorAll(tileSel)]:[];
    const markers=nodes.filter(n=>!n.parentElement?.closest(tileSel) && n.getClientRects().length);
    if (!markers.length && tray) {
      for(const img of tray.querySelectorAll('img,video')) {
        const card=img.parentElement;
        if(img.offsetWidth>=60 && card && card!==tray &&
          !card.hasAttribute('data-composer-attachments-scroll-container') &&
          card.querySelectorAll('img,video').length===1) markers.push(card);
      }
    }
    // A preview and its remove button can be siblings. Use a separate
    // containing block per card, never the row shared by multiple previews.
    const tiles=[...new Set(markers.map(n=>{
      for(let outer=n.parentElement;outer && outer!==tray && !outer.hasAttribute('data-composer-attachments-scroll-container');outer=outer.parentElement){
        if (n.querySelector(removeSel) || markers.some(m=>m!==n && outer.contains(m))) break;
        if (outer.querySelector(removeSel) && outer.offsetWidth<=n.offsetWidth+18) return outer;
      }
      return n;
    }))];
    const tail=tiles.at(-1);
    // A removal or a responsive resize can change the last visible card
    // without adding a new attachment. Preserve the user's scroll position.
    const added=tail && !marked.has(tail);
    // Width measurements must start from the host's own boxes after removal.
    clearRail();
    if(!tail) {
      if(strip) resize.unobserve(strip);
      strip=null;
      return;
    }
    let row=tail.parentElement;
    while (row!==tray && !tiles.every(el=>row.contains(el))) row=row.parentElement;
    let viewport=tray.querySelector('[data-composer-attachments-scroll-container]');
    for(let el=row;el && el!==tray;el=el.parentElement) {
      if (/^(auto|scroll)$/.test(getComputedStyle(el).overflowX)) {viewport=el;break;}
    }
    viewport ||= row;
    if(strip!==viewport) {
      if(strip) resize.unobserve(strip);
      strip=viewport;
      resize.observe(strip);
    }
    const rowStyle=getComputedStyle(row);
    const gap=parseFloat(rowStyle.columnGap)||8;
    const inset=Math.max(12,parseFloat(rowStyle.paddingInlineStart)||0,parseFloat(rowStyle.paddingInlineEnd)||0);
    const count=Math.min(6,tiles.length);
    const space=Math.min(strip.clientWidth||box.clientWidth,tray.clientWidth||box.clientWidth,box.clientWidth);
    const dim=Math.max(76,Math.floor((space-2*inset-gap*(count-1)-4)/count));
    const records=tiles.map(tile=>{
      const rect=tile.getBoundingClientRect();
      const square=rect.width>=60 && rect.width<190 && Math.abs(rect.width-rect.height)<16;
      const staticTile=getComputedStyle(tile).position==='static';
      const targets=[];
      // Only shrink square media, never a rectangular file name, chip or control.
      if (square && rect.width>dim) {
        for(let el=tile;el && el!==row;el=el.parentElement) {
          const r=el.getBoundingClientRect();
          if(Math.abs(r.width-rect.width)<6 && Math.abs(r.height-rect.height)<6) targets.push(el);
        }
      }
      const remove=tile.querySelector(removeSel) ||
        [...tile.querySelectorAll('button[aria-label],[role="button"][aria-label]')].find(n=>{
          const r=n.getBoundingClientRect();
          return r.width>0 && r.width<=32 && r.height<=32 && getComputedStyle(n).position==='absolute';
        });
      const wrapper=remove?.parentElement;
      const absolute=wrapper && wrapper!==tile && getComputedStyle(wrapper).position==='absolute' &&
        wrapper.offsetWidth<=40 && wrapper.offsetHeight<=40;
      return {tile,targets,remove,staticTile,cover:absolute?wrapper:null};
    });
    mark(strip,'rail');
    for(const {tile,targets,remove,cover,staticTile} of records) {
      mark(tile,'tile');
      if (staticTile) setAttr(tile,'data-cp-tile','relative');
      for(const node of targets) {
        mark(node,'thumb');
        node.style.setProperty('--cp-thumb-size',dim+'px');
      }
      if(remove) mark(remove,'remove');
      if(cover) mark(cover,'remove-wrap');
    }
    if (added) reveal(tail);
  }
  function update(){
    frame=0;
    if (!box?.isConnected || disposed) return;
    gauge();
    if (railDirty) {railDirty=false;rail();}
  }
  function focus(ev) {
    const tile=ev.target.closest?.('[data-cp-tile]');
    if(tile && strip?.contains(tile)) reveal(tile);
  }
  function release(){
    cancelAnimationFrame(frame);frame=0;
    usageBar.release();
    changes.disconnect();resize.disconnect();
    box?.removeEventListener('focusin',focus);
    meter?.removeAttribute('data-cp-context');
    meter?.removeAttribute('data-cp-context-source');
    clearRail();unmarkTip();
    box=meter=strip=null;expanded=false;
  }
  function apply(next) {
    if (box===next) {if(box)usageBar.apply(box);return;}
    release();
    if(!next) return;
    box=next;
    usageBar.apply(box);
    railDirty=true;
    changes.observe(box,{childList:true,subtree:true,attributes:true,attributeFilter:['aria-describedby','aria-label','aria-expanded','data-visible-attachments']});
    resize.observe(box);
    box.addEventListener('focusin',focus);
    update();
  }
  return {apply,scrollHold,destroy:release};
}

// Opt-in, renderer-only calendar. Only [tokens, session visits] per local
// calendar day reach disk. Cumulative snapshots, IDs and per-window ownership
// are transient and never cross the host binding.
function mountTokenCalendar(){
  const key='codex-prism:heat-v1', history='codex-prism:heat-days-v1';
  const ranges=['7','30','all'];
  const count=n=>Number.isSafeInteger(n) && n>=0;
  const dayKey=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
  function dayOffset(offset,date=new Date()){
    return new Date(date.getFullYear(),date.getMonth(),date.getDate()+offset,12);
  }
  function load(name){
    try{
      const raw=win.localStorage.getItem(name);
      if(raw && raw.length<=32768)return JSON.parse(raw);
    }catch{}
    return null;
  }
  function readPrefs(){
    const x=load(key);
    return {enabled:x?.enabled===true,show:x?.show!==false,range:ranges.includes(x?.range)?x.range:'all',
      revision:count(x?.revision)?x.revision:0};
  }
  function readDays(){
    const data=load(history), result={};
    if(!data || typeof data!=='object')return result;
    const oldest=dayKey(dayOffset(-364)),today=dayKey(new Date());
    for(const [day,pair] of Object.entries(data)){
      if(!/^\d{4}-\d{2}-\d{2}$/.test(day)||day<oldest||day>today||
         !Array.isArray(pair)||pair.length!==2||!pair.every(count)||!pair[0])continue;
      result[day]=pair;
    }
    return result;
  }
  let prefs=readPrefs(),days=prefs.enabled?readDays():{},box,area,root,dirty=false,saveTimer,clock;
  const cursors=new Map();
  const warn=()=>dock?.toast(text('本机存储不可用，未能保存用量。','Local storage unavailable. Usage could not be saved.'));
  const active=()=>prefs.enabled && config.enabled && !disposed;
  function save(){
    clearTimeout(saveTimer);saveTimer=0;
    if(!dirty)return;
    const live=readPrefs();
    if(!live.enabled || live.revision!==prefs.revision)return;
    const cutoff=dayKey(dayOffset(-364));
    for(const day of Object.keys(days))if(day<cutoff)delete days[day];
    try{win.localStorage.setItem(history,JSON.stringify(days));dirty=false;}
    catch{warn();}
  }
  function change(patch,erase=false){
    save();
    const before=readPrefs(),next={...before,...patch};
    if(erase || before.enabled!==next.enabled)next.revision++;
    try{
      win.localStorage.setItem(key,JSON.stringify(next));
      if(erase)win.localStorage.removeItem(history);
    }catch{warn();return;}
    sync();
  }
  function sync(){
    const next=readPrefs();
    if(next.revision!==prefs.revision || next.enabled!==prefs.enabled){
      clearTimeout(saveTimer);saveTimer=0;dirty=false;cursors.clear();
      days=next.enabled?readDays():{};
    }
    prefs=next;
    refresh(true);
    dock?.apply();
  }
  listen(win,'storage',e=>{
    if(e.key===key || e.key===null)sync();
    if(e.key===history && prefs.enabled && !dirty){days=readDays();render();}
  });
  listen(win,'pagehide',save);
  listen(doc,'visibilitychange',()=>{if(doc.hidden)save();else refresh();});

  // Codex reports a thread-wide cumulative total. Never book earlier history
  // on startup. A first snapshot without a last request is only a baseline.
  function tokens(sample){
    if(count(sample?.inputTokens) && count(sample.outputTokens)){
      const sum=sample.inputTokens+sample.outputTokens;
      return count(sum)?sum:null;
    }
    return count(sample?.totalTokens)?sample.totalTokens:null;
  }
  function record(owner,total,last){
    const prev=cursors.get(owner);
    if(prev && total<=prev.total)return;
    const delta=prev ? total-prev.total : (last!=null && last<=total ? last : 0);
    const day=dayKey(new Date());
    cursors.delete(owner);
    cursors.set(owner,{total,day:delta?day:prev?.day});
    if(cursors.size>512)cursors.delete(cursors.keys().next().value);
    if(!delta || !writer)return;
    const [used,visits]=days[day]||[0,0];
    if(!count(used+delta))return;
    days[day]=[used+delta,visits+Number(prev?.day!==day)];
    dirty=true;
    if(!saveTimer)saveTimer=setTimeout(save,250);
    render();
  }
  // Only one window writes. Mirrors retain the same in-memory high-water
  // marks so the next writer can take over when a window closes. No thread
  // names or identifiers travel over the channel, only a per-process digest.
  let bus,writer=false,lease,release,serial=Promise.resolve();
  function disconnect(){
    save();
    lease?.abort();release?.();bus?.close();
    lease=release=bus=null;writer=false;cursors.clear();
  }
  function connect(){
    if(!active()){if(lease)disconnect();return;}
    if(lease)return;
    lease=new AbortController();
    const {signal}=lease;
    win.addEventListener('message',report,{signal});
    const name='codex-prism:heat:'+instance;
    try{
      bus=new win.BroadcastChannel(name);
      bus.onmessage=({data})=>{
        if(!active() || signal.aborted || !data || data.revision!==prefs.revision ||
           typeof data.owner!=='string' || !/^[0-9a-f]{32}$/.test(data.owner) ||
           !count(data.total) || !(data.last===null || count(data.last)))return;
        record(data.owner,data.total,data.last);
      };
    }catch{}
    const fallback=()=>{if(!signal.aborted)writer=location.pathname==='/index.html';};
    if(!win.navigator.locks || !bus){fallback();return;}
    win.navigator.locks.request(name,{signal},()=>{
      if(signal.aborted)return;
      days=readDays();writer=true;render();
      return new Promise(done=>{release=done;});
    }).catch(fallback);
  }
  function publish(id,total,last){
    if(!bus || !win.crypto?.subtle){if(writer)record(id,total,last);return;}
    const {revision}=prefs,{signal}=lease;
    serial=serial.then(async()=>{
      if(signal.aborted || revision!==prefs.revision)return;
      const bytes=new TextEncoder().encode(instance+'\nheat\n'+id);
      const hash=await win.crypto.subtle.digest('SHA-256',bytes);
      if(signal.aborted || revision!==prefs.revision || !active())return;
      const owner=Array.from(new Uint8Array(hash,0,16),n=>n.toString(16).padStart(2,'0')).join('');
      bus.postMessage({owner,total,last,revision});
      record(owner,total,last);
    }).catch(()=>{});
  }
  function report(e){
    const msg=e.data;
    if(!active() || e.source!==win || e.origin!==win.location.origin ||
       msg?.type!=='mcp-notification' || msg.method!=='thread/tokenUsage/updated')return;
    const {threadId,tokenUsage}=msg.params||{},host=msg.hostId||'local';
    if(![threadId,host].every(id=>typeof id==='string' && /^[\w.:-]{1,160}$/.test(id)))return;
    const total=tokens(tokenUsage?.total);
    if(total!=null && lease)publish(taskThread(host,threadId),total,tokens(tokenUsage?.last));
  }

  // The home view owns a single static calendar. A changing token counter
  // updates the totals and cell shades without rebuilding the grid or focus.
  let view,paint=0;
  function clearCard(){
    if(!root)return;
    clearTimeout(clock);cancelAnimationFrame(paint);paint=0;
    root.remove();root=view=null;
  }
  function calendar(today,locale){
    const cn=locale==='zh-CN';
    const format=new Intl.NumberFormat(locale);
    const compact=new Intl.NumberFormat(locale,{notation:'compact',maximumFractionDigits:2});
    const dateFormat=new Intl.DateTimeFormat(locale,{month:'short',day:'numeric',year:'numeric'});
    const total=el('strong'),active=el('strong'),sessions=el('strong');
    active.dataset.active='';sessions.dataset.sessions='';
    const metric=(label,value,title)=>{const m=el('div','cp-heat-metric',el('span','',label),value);m.title=title;return m;};
    const tabs=el('div','cp-heat-ranges');
    tabs.setAttribute('role','group');tabs.setAttribute('aria-label',text('统计范围','Period'));
    for(const [i,label] of [text('近 7 天','7 days'),text('近 30 天','30 days'),text('全部','All')].entries()){
      const b=button('',label,()=>change({range:ranges[i]}));
      tabs.append(b);
    }
    const head=el('div','cp-heat-head',
      metric(text('Token 用量','Tokens'),total,text('输入与输出合计，缓存输入仅计一次','Input plus output, cached input counted once')),
      metric(text('活跃天数','Active days'),active,text('收到新增用量的日期数','Days with new usage')),
      metric(text('会话次数','Sessions'),sessions,text('同一会话每天计一次，重启后重新计次','Once per session per day. Restarts start a new count.')),tabs);
    const grid=el('div','cp-heat-grid'),months=el('div','cp-heat-months');
    const labels=el('div','cp-heat-labels');
    for(const label of cn?['一','','三','','五','','日']:['M','','W','','F','','S'])labels.append(el('span','',label));
    const canvas=el('div','cp-heat-canvas',months,grid);
    const scroller=el('div','cp-heat-scroll',canvas);
    const legend=el('div','cp-heat-key',text('少','Less'));
    for(let i=0;i<=4;i++){const swatch=el('i');swatch.dataset.level=i;legend.append(swatch);}
    legend.append(text('多','More'));
    const readout=el('output'),cells=[];
    const now=new Date(),weekday=(now.getDay()+6)%7;
    const monthFormat=new Intl.DateTimeFormat(locale,{month:'short'});
    for(let pos=0;pos<53*7;pos++){
      const age=364+weekday-pos;
      if(age<0 || age>364){grid.append(el('span'));continue;}
      const d=dayOffset(-age,now),day=dayKey(d),col=Math.floor(pos/7);
      if(d.getDate()===1 && col<51){
        const label=el('span','',monthFormat.format(d));
        label.style.gridColumn=String(col+1);months.append(label);
      }
      const cell=el('span');cell.dataset.day=day;
      cell.setAttribute('role','img');cell.tabIndex=age===0?0:-1;
      if(!age)cell.setAttribute('aria-current','date');
      cells.push({day,cell,age});grid.append(cell);
    }
    const summary=()=>days[today]
      ?text('今天','Today')+'  ·  '+format.format(days[today][0])+' tokens'
      :text('从开启时开始统计','Counts start when enabled');
    const describe=day=>dateFormat.format(new Date(day+'T12:00:00'))+'  ·  '+format.format(days[day]?.[0]||0)+' tokens';
    const show=e=>{if(e.target.dataset.day)readout.textContent=describe(e.target.dataset.day);};
    const reset=()=>{readout.textContent=summary();};
    grid.onpointerover=show;grid.onpointerleave=reset;
    grid.addEventListener('focusin',show);grid.addEventListener('focusout',reset);
    grid.onkeydown=e=>{
      const n=({ArrowUp:-1,ArrowDown:1,ArrowLeft:-7,ArrowRight:7})[e.key];
      if(!n)return;
      const i=cells.findIndex(({cell})=>cell===e.target);
      if(i<0)return;
      e.preventDefault();e.stopPropagation();
      const next=cells[Math.max(0,Math.min(i+n,cells.length-1))].cell;
      e.target.tabIndex=-1;next.tabIndex=0;next.focus();
    };
    root.setAttribute('aria-label',text('每日 Token 用量热力图','Daily token heatmap'));
    root.replaceChildren(head,el('div','cp-heat-chart',labels,scroller),el('div','cp-heat-foot',readout,legend));
    scroller.scrollLeft=scroller.scrollWidth;
    clearTimeout(clock);
    clock=setTimeout(()=>{if(!disposed && root)render();},new Date(now.getFullYear(),now.getMonth(),now.getDate()+1).getTime()-now.getTime()+100);
    return {today,locale,update(){
      let sum=0,visits=0,used=0,peak=1;
      const span=prefs.range==='all'?365:Number(prefs.range);
      for(const {day,age} of cells){
        const pair=days[day];
        if(age>=span || !pair)continue;
        sum+=pair[0];visits+=pair[1];used++;peak=Math.max(peak,pair[0]);
      }
      total.dataset.total=sum;total.title=format.format(sum)+' tokens';
      total.textContent=sum>=1000000?compact.format(sum):format.format(sum);
      active.textContent=format.format(used);sessions.textContent=format.format(visits);
      ranges.forEach((range,i)=>pressed(tabs.children[i],prefs.range===range));
      for(const {day,age,cell} of cells){
        const n=days[day]?.[0]||0;
        const level=age>=span?'off':n?Math.ceil(4*Math.sqrt(n/peak)):0;
        setAttr(cell,'data-level',level);
        if(cell.dataset.count!==String(n)){
          cell.dataset.count=n;
          cell.setAttribute('aria-label',describe(day));
        }
      }
      const focused=grid.querySelector(':focus')||grid.querySelector('[data-day]:hover');
      if(focused)show({target:focused});else reset();
    }};
  }
  function render(){
    if(!root || doc.hidden || paint)return;
    paint=requestAnimationFrame(()=>{
      paint=0;
      if(!root || disposed || doc.hidden)return;
      const today=dayKey(new Date()),locale=text('zh-CN','en-US');
      if(view?.today!==today || view.locale!==locale){
        view=calendar(today,locale);
      }
      view.update();
    });
  }
  function refresh(force=false){
    connect();
    if(!active() || !prefs.show || !box?.isConnected || !area || doc.hidden)return clearCard();
    const home=box.closest('[data-composer-placement="home"]');
    if(!home || home.closest('[data-floating-chat-surface],[data-question-open]'))return clearCard();
    // Keep the entire native composer (including its rail and pet stage)
    // together. The below-composer slot belongs to Codex's suggestions.
    if(root?.isConnected && root.nextElementSibling===home){
      if(force || view?.locale!==text('zh-CN','en-US'))render();
      return;
    }
    clearCard();
    root=el('section','cp-heat');
    root.id='codex-prism-heatmap';
    home.before(root);
    render();
  }
  return {
    get prefs(){return prefs;},
    change,place(node,pane){box=node;area=pane;refresh();},
    destroy(){disconnect();clearCard();},
  };
}
