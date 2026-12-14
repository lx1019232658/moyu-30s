const {createGame} = require('./rules.js');
const {drawScene} = require('./canvas-view.js');
const {createGameAudio} = require('./game-audio.js');

const clock = typeof performance !== 'undefined' && typeof performance.now === 'function'
  ? () => performance.now() : Date.now;
const audio = createGameAudio(tt);
const game = createGame({
  clock,
  read(key) { try { return tt.getStorageSync(key); } catch (error) { return undefined; } },
  write(key,value) { try { tt.setStorageSync(key,value); } catch (error) {} },
  onSound(name) { if (visible) audio.playEffect(name); }
});
const canvas = tt.createCanvas();
const ctx = canvas.getContext('2d');
const requestFrame = typeof requestAnimationFrame === 'function' ? requestAnimationFrame : callback => setTimeout(callback, 33);
const stampKey = 'snack-heist.sidebar-stamp';
let view;
let regions = [];
let pressed;
let scheduled = false;
let visible = true;
let lastDraw = -Infinity;
let sidebar = false;
let sidebarEntry = false;
let stamp = false;
try { stamp = Boolean(tt.getStorageSync(stampKey)); } catch (error) {}

function resize() {
  const info = tt.getSystemInfoSync();
  const width = info.windowWidth || info.screenWidth || 360;
  const height = info.windowHeight || info.screenHeight || 640;
  const dpr = Math.min(info.pixelRatio || 1, 3);
  const menu = typeof tt.getMenuButtonBoundingClientRect === 'function'
    ? tt.getMenuButtonBoundingClientRect() : null;
  const safeArea = info.safeArea || {};
  const menuBottom = (menu && menu.bottom) || 0;
  const top = Math.max(12, (safeArea.top || 0)+8, menuBottom+8);
  const bottom = Math.max(12, (info.screenHeight || height)-(safeArea.bottom || height)+6);
  const scale = Math.min((width-12)/360, Math.max(120,height-top-bottom)/594, 1.35);
  view = {width,height,dpr,scale,left:(width-360*scale)/2,top};
  canvas.width = Math.round(width*dpr);
  canvas.height = Math.round(height*dpr);
}

function draw(now = clock()) {
  const state = game.snapshot(now);
  audio.syncMusic(visible && state.mode==='playing');
  const sidebarLabel = sidebarEntry&&!stamp?'领取回访纪念章':stamp?'已获回访章 · 侧边栏':'侧边栏回访';
  regions = drawScene(ctx,view,state,now,{pressed,sidebar,sidebarLabel,
    soundLabel:audio.available ? (audio.isMuted() ? '声音 关' : '声音 开') : ''});
  lastDraw = now;
  if (visible && (state.mode==='playing' || (pressed && pressed.until>now))) queueFrame();
}

function queueFrame() {
  if (scheduled) return;
  scheduled = true;
  requestFrame(()=>{
    scheduled = false;
    if (!visible) return;
    const now = clock();
    game.tick(now);
    if (now-lastDraw>=30 || game.snapshot(now).mode==='finished') draw(now);
    else queueFrame();
  });
}

function openSidebar() {
  if (sidebarEntry && !stamp) {
    stamp = true;
    try { tt.setStorageSync(stampKey,true); } catch (error) {}
    if (typeof tt.showToast==='function') tt.showToast({title:'已领取回访纪念章',icon:'success'});
    return;
  }
  if (typeof tt.showModal!=='function') return;
  tt.showModal({title:'从侧边栏回到茶水间',content:'在抖音首页打开侧边栏，从最近玩过的小游戏进入。首次回来可领取回访纪念章。',
    confirmText:'去侧边栏',success({confirm}){
      if (confirm) tt.navigateToScene({scene:'sidebar',fail(){
        if (typeof tt.showToast==='function') tt.showToast({title:'暂时无法打开侧边栏',icon:'none'});
      }});
    }});
}

function touch(event) {
  const touches = event.changedTouches && event.changedTouches.length ? event.changedTouches : event.touches;
  const point = touches && touches[0];
  if (!point || !visible) return;
  const clientX = point.clientX != null ? point.clientX : point.pageX;
  const clientY = point.clientY != null ? point.clientY : point.pageY;
  const x = (clientX-view.left)/view.scale;
  const y = (clientY-view.top)/view.scale;
  const target = regions.find(rect=>x>=rect.x && x<rect.x+rect.w && y>=rect.y && y<rect.y+rect.h);
  if (!target) return;
  const id = target.id;
  const now = clock();
  pressed = {id,until:now+100};
  if (id.startsWith('door-')) game.tap(Number(id.slice(5)));
  else if (id.startsWith('stage-')) game.select('campaign',Number(id.slice(6)));
  else if (id==='action') game.action();
  else if (id==='pause') game.pause();
  else if (id==='audio') audio.toggle();
  else if (id==='sidebar') openSidebar();
  draw(now);
}

function show(options) {
  sidebarEntry = Boolean(options && options.launch_from==='homepage' && options.location==='sidebar_card');
  visible = true;
  resize();
  draw();
}

tt.onShow(show);
tt.onHide(()=>{visible=false;audio.silence();game.pause();pressed=null;});
tt.onTouchStart(touch);
if (typeof tt.onWindowResize==='function') tt.onWindowResize(()=>{resize();draw();});
show(typeof tt.getLaunchOptionsSync==='function' ? tt.getLaunchOptionsSync() : undefined);
if (typeof tt.checkScene==='function' && typeof tt.navigateToScene==='function') {
  tt.checkScene({scene:'sidebar',success(result){sidebar=Boolean(result.isExist);if(visible)draw();}});
}
