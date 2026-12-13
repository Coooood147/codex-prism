/* Codex Prism · GPL-3.0-only · 2026-12-14
 * Observe controls and state attributes in the active conversation only.
 * A disappearing Stop button alone is not evidence of a successful reply. */
const stopControl = '[data-stop-response],button:is([aria-label="停止"],[aria-label^="停止生成"],[aria-label^="停止响应"],[aria-label^="停止任务"],[aria-label^="中断"],[aria-label="Stop" i],[aria-label^="Stop generating" i],[aria-label^="Stop response" i],[aria-label^="Interrupt" i])';
const taskError = '[data-turn-error]:not([data-turn-error="false"]),[data-response-error]:not([data-response-error="false"]),[data-turn-status="error"],[data-turn-status="failed"],[role="alert"]:is([data-variant="error"],[data-type="error"])';
const taskStop = '[data-turn-status="cancelled"],[data-turn-status="canceled"],[data-turn-status="interrupted"],[data-turn-status="stopped"]';
const taskDone = '[data-final-response="true"],[data-turn-status="completed"]';
const taskMarkers=[stopControl,taskError,taskStop,taskDone,'[data-turn-transcript]','[data-turn-status]'].join(',');
function mountTaskSignals(rescan) {
  let owner, tracking, initialFinal, pending, cancelled, wasBusy, settle, expiry;
  let phase='idle';
  const has=(turn,selector)=>!!(turn?.matches(selector) || turn?.querySelector(selector));
  function reset() {
    clearTimeout(settle); clearTimeout(expiry);
    tracking=initialFinal=null;
    pending=cancelled=wasBusy=false;
    phase='idle';
  }
  function finish(result) {
    reset();
    phase=result;
    expiry=setTimeout(()=>{phase='idle';rescan();},result==='stopped'?1050:2450);
  }
  listen(doc,'click',ev=>{
    if (wasBusy && owner?.contains(ev.target) && ev.target.closest?.(stopControl)) cancelled=true;
  },{capture:true});
  function read(composer,pane) {
    if (owner!==composer) {reset();owner=composer;}
    if (!owner || !pane) return {busy:false,phase:'idle'};
    const busy=!![...owner.querySelectorAll(stopControl)].find(b=>b.offsetWidth && !b.closest('[hidden],[aria-hidden="true"]'));
    if (!busy && !wasBusy && !pending) return {busy,phase};
    const scope=owner.closest('[data-app-shell-active-page="true"]') || pane;
    const last=[...scope.querySelectorAll('[data-turn-transcript]')].reverse().find(t=>
      !t.closest('[data-app-shell-active-page="false"],[aria-hidden="true"],[hidden]'));
    if (busy) {
      if (!wasBusy && !pending) {
        reset();
        if (last && has(last,[taskDone,taskStop,taskError].join(','))) initialFinal=last;
      }
      clearTimeout(settle);
      pending=false;
      if (last && last!==initialFinal && (!tracking || !tracking.isConnected ||
          has(last,'[data-live-response-surface],[data-turn-status="running"]'))) tracking=last;
      wasBusy=true;
      phase='working';
    } else {
      wasBusy=false;
      const turn=tracking?.isConnected ? tracking : last!==initialFinal ? last : null;
      if (cancelled || has(turn,taskStop)) finish('stopped');
      else if (has(turn,taskError)) finish('error');
      else if (has(turn,taskDone)) finish('done');
      else if (!pending) {
        // React can commit the final answer and the button in separate frames.
        pending=true;
        settle=setTimeout(()=>{reset();rescan();},1100);
      }
    }
    return {busy,phase};
  }
  return {read,destroy:reset};
}
