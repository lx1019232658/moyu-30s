const snacks = [['🍩','甜甜圈'],['🍪','曲奇'],['🍙','饭团'],['🧁','纸杯蛋糕'],['🥨','蝴蝶脆饼']];
const pudding = ['🍮','布丁'];
const recipes = [['🍮','焦糖布丁'],['🍓','草莓布丁'],['🍵','抹茶布丁'],['🍫','巧克力布丁']];
const bentoItems = [['🍙','饭团'], ['🧃','饮品'], ['🍮','甜点']];
const chapterSize = 5;
const stages = [
  {title:'午休铃响', icon:'🍩', seconds:30, difficulty:'入门', goal:'抢 12 份零食，并打出 4 连击。', star:'打出 10 连击',
    phases:['单柜热身','双柜齐开','加速收尾'], times:[0,10,20],
    progress:r=>`${r.caught}/12 份 · 最高 ${r.longest}/4 连击`, pass:r=>r.caught>=12&&r.longest>=4, earnsStar:r=>r.longest>=10},
  {title:'老板巡逻', icon:'👔', seconds:40, difficulty:'进阶', goal:'拿到 190 分，最多被抓 2 次。点通行证可抵挡一次。', star:'拿到 270 分，且一次也没被抓',
    phases:['偶尔巡逻','贴身巡逻','双人巡逻'], times:[0,13,27],
    progress:r=>`${r.score}/190 分 · 被抓 ${r.bosses}/2 次`, pass:r=>r.score>=190&&r.bosses<=2, earnsStar:r=>r.score>=270&&r.bosses===0},
  {title:'布丁补货', icon:'🍮', seconds:45, difficulty:'挑战', goal:'按订单点对口味，交付 15 单。每单换一个口味。', star:'交付至少 20 单，且零错单',
    phases:['两种口味','三种口味','四种口味'], times:[0,15,30],
    progress:r=>`${r.orders}/15 单 · 错 ${r.decoys} 单`, pass:r=>r.orders>=15, earnsStar:r=>r.orders>=20&&r.decoys===0},
  {title:'茶水间停电', icon:'💡', seconds:50, difficulty:'困难', goal:'记住哪些柜门里有零食，熄灯后把这些柜门都点开。答对 12 轮。', star:'至少答对 16 轮，且没有点错柜门',
    phases:['记 1 扇','记 2 扇','记 3 扇'], times:[0,16,33],
    progress:r=>`答对 ${r.boards}/12 轮 · 点错 ${r.errors} 次`, pass:r=>r.boards>=12, earnsStar:r=>r.boards>=16&&r.errors===0},
  {title:'午休终极冲刺', icon:'👑', seconds:60, difficulty:'高难', goal:'轮番应对巡逻、布丁急单和双倍冲刺，拿到 900 分。', star:'拿到 1200 分',
    phases:['双柜热身','老板巡逻','布丁急单','双倍冲刺'], times:[0,15,30,45],
    progress:r=>`${r.score}/900 分`, pass:r=>r.score>=900, earnsStar:r=>r.score>=1200},
  {title:'布丁配对', icon:'🍮', seconds:45, difficulty:'观察', goal:'每轮找出两份同口味布丁，配成 10 对。', star:'配成 15 对，且没有选错',
    phases:['三柜找同款','四柜找同款','五柜找同款'], times:[0,15,30], mechanic:'pair',
    progress:r=>`配对 ${r.pairs}/10 · 失误 ${r.errors} 次`, pass:r=>r.pairs>=10, earnsStar:r=>r.pairs>=15&&r.errors===0},
  {title:'零食闪送', icon:'📦', seconds:50, difficulty:'反应', goal:'包裹会换柜。等出现「可收件」再点，收齐 15 件。', star:'收到 22 件，且没有抢点',
    phases:['包裹转柜','加速转柜','老板挡路'], times:[0,16,33], mechanic:'express',
    progress:r=>`签收 ${r.delivered}/15 · 失误 ${r.errors+r.bosses} 次`, pass:r=>r.delivered>=15, earnsStar:r=>r.delivered>=22&&r.errors+r.bosses===0},
  {title:'倒序开柜', icon:'🔢', seconds:55, difficulty:'记忆', goal:'记住柜上的数字。熄灯后从大到小点，答对 10 轮。', star:'答对 14 轮，且没有点错',
    phases:['倒着点 2 扇','倒着点 3 扇','倒着点 4 扇'], times:[0,18,36], mechanic:'reverse',
    progress:r=>`倒序答对 ${r.boards}/10 · 点错 ${r.errors} 次`, pass:r=>r.boards>=10, earnsStar:r=>r.boards>=14&&r.errors===0},
  {title:'便当补给站', icon:'🍱', seconds:60, difficulty:'取舍', goal:'饭团、饮品、甜点各拿一份，装好 10 份便当。', star:'出餐 14 份，且没有重复拿料',
    phases:['三种食材','补给加速','躲开巡逻'], times:[0,20,40], mechanic:'bento',
    progress:r=>`出餐 ${r.bentos}/10 · 重复 ${r.errors} 次`, pass:r=>r.bentos>=10, earnsStar:r=>r.bentos>=14&&r.errors===0},
  {title:'打烊前最后一轮', icon:'🏆', seconds:80, difficulty:'综合', goal:'配 5 对、签收 6 件、倒序 3 轮、装 4 份便当。', star:'四项达标，且没有失误',
    phases:['布丁配对','零食闪送','倒序开柜','便当补给'], times:[0,18,38,60], mechanics:['pair','express','reverse','bento'],
    progress:r=>`配对 ${r.pairs}/5 · 签收 ${r.delivered}/6 · 倒序 ${r.boards}/3 · 出餐 ${r.bentos}/4`,
    pass:r=>r.pairs>=5&&r.delivered>=6&&r.boards>=3&&r.bentos>=4, earnsStar:r=>r.errors+r.bosses===0}
];

function createGame({clock = Date.now, read = () => undefined, write = () => {}, onSound = () => {}} = {}) {
  const bestKey = 'snack-heist.best';
  const campaignKey = 'snack-heist.campaign.v1';
  let best = Math.max(0, Number(read(bestKey)) || 0);
  const saved = read(campaignKey) || {};
  let cleared = Number.isInteger(saved.cleared) ? Math.min(stages.length, Math.max(0, saved.cleared)) : 0;
  const stars = new Set(Array.isArray(saved.stars) ? saved.stars.filter(index => Number.isInteger(index) && index >= 0 && index < cleared) : []);
  const slots = Array.from({length:6}, () => ({target:null, expires:0, effect:'', points:''}));
  let mode = 'ready';
  let game = 'campaign';
  let level = Math.min(cleared, stages.length - 1);
  let roundLength = 30000;
  let round;
  let card;
  let feedback = '';
  let resultAction;
  let endsAt = 0;
  let pausedAt = 0;
  let nextWave = 0;
  let wave = 0;
  let lastMain = -1;
  let finalGold = false;
  let phaseIndex = 0;
  let memory = null;
  let delivery = null;

  function activeMechanic() {
    const stage = stages[level];
    if (stage.mechanic) return stage.mechanic;
    return stage.mechanics ? stage.mechanics[phaseIndex] : undefined;
  }

  function showSlotFeedback(index, now, effect, points) {
    Object.assign(slots[index], {target:null, expires:now+230, effect, points});
    onSound(effect === 'miss' ? 'miss' : 'hit');
  }

  function clearSlot(index, missed = false) {
    const slot = slots[index];
    if (missed && slot.target && ['snack', 'gold', 'pudding'].includes(slot.target.kind)) round.streak = 0;
    Object.assign(slot, {target: null, expires: 0, effect: ''});

  }

  function spawn(index, kind, now, lifetime, item, ingredient) {
    const items = {boss:['👔','老板'], gold:['👑','金色零食'], shield:['🎫','通行证']};
    const [icon, name] = item || items[kind] || pick([...snacks, pudding]);
    Object.assign(slots[index], {target: {kind, icon, name, ingredient}, expires: now + lifetime, effect: ''});

  }

  function pick(choices) { return choices[Math.floor(Math.random() * choices.length)]; }

  function take(choices) { return choices.splice(Math.floor(Math.random() * choices.length), 1)[0]; }

  function openQuickWave(now, remaining) {
    const available = slots.map((_, index) => index).filter(index => !slots[index].expires);
    const preferred = available.filter(index => index !== lastMain);
    if (!available.length) return;
    const index = pick(preferred.length ? preferred : available);
    wave++;
    const speed = 1150 - 560 * (1 - remaining / roundLength);
    lastMain = index;
    const others = available.filter(other => other !== index);
    spawn(index, wave % 7 === 0 ? 'gold' : 'snack', now, speed);
    if (wave >= 3 && wave % (remaining > 12000 ? 3 : 2) === 0 && others.length) spawn(pick(others), 'boss', now, speed);
    nextWave = now + speed * .91;
  }

  function currentRecipe() { return recipes[round.orders % recipes.length]; }

  function openOrder(doors, now, lifetime, choices) {
    const order = currentRecipe();
    const wrong = recipes.filter(recipe => recipe !== order);
    spawn(take(doors), 'order', now, lifetime, order);
    for (let i = 1; i < choices; i++) spawn(take(doors), 'decoy', now, lifetime, take(wrong));
  }

  function openMemory(doors, now, reverse = false, variant = phaseIndex) {
    const count = variant + (reverse ? 2 : 1);
    const reveal = (reverse ? [1600,1750,1900] : [1400,1250,1100])[variant];
    const answer = (reverse ? [2600,2950,3300] : [2100,2300,2500])[variant];
    memory = {spots:new Set(), found:new Set(), revealing:true, revealAt:now+reveal, endsAt:now+reveal+answer, sequence:reverse ? [] : null};
    for (let i = 0; i < count; i++) {
      const index = take(doors);
      memory.spots.add(index);
      if (reverse) memory.sequence.unshift(index);
      const item = reverse ? [String(i+1), `第 ${i+1} 位`] : undefined;
      spawn(index, 'memory-snack', now, reveal, item);
    }
    nextWave = memory.endsAt + 350;

  }

  function closeMemory(now) {
    memory = null;
    slots.forEach((_, index) => clearSlot(index));
    nextWave = now + 550;

  }

  function updateMemory(now) {
    if (now >= memory.endsAt) {
      feedback = '时间到，准备记下一轮。';
      closeMemory(now);
    } else if (memory.revealing && now >= memory.revealAt) {
      memory.revealing = false;
      slots.forEach((_, index) => clearSlot(index));

    }
  }

  function guessDoor(index, now) {
    updateMemory(now);
    if (!memory || memory.revealing || memory.found.has(index)) return;
    const correct = memory.sequence ? index === memory.sequence[memory.found.size] : memory.spots.has(index);
    if (!correct) {
      round.errors++;
      feedback = memory.sequence ? '顺序点错了，下一轮再试！' : '这扇是空的，下一轮再试！';
      closeMemory(now);
      showSlotFeedback(index, now, 'miss', '点错');
      return;
    }
    memory.found.add(index);
    if (memory.found.size < memory.spots.size) {
      onSound('hit');
      return;
    }
    round.boards++;
    const points = memory.spots.size * 10;
    round.score += points;

    feedback = '这一轮全找对了！';
    closeMemory(now);
    showSlotFeedback(index, now, 'hit', `+${points}`);
  }

  function openPair(doors, now, lifetime, decoys) {
    round.pairHalf = false;
    const flavors = [...recipes];
    const match = take(flavors);
    spawn(take(doors), 'pair', now, lifetime, match);
    spawn(take(doors), 'pair', now, lifetime, match);
    for (let i = 0; i < decoys; i++) spawn(take(doors), 'mismatch', now, lifetime, take(flavors));
  }

  function openDelivery(doors, now, lifetime, variant) {
    const from = take(doors);
    const to = take(doors);
    delivery = {from, to, at:now+[790,660,560][variant], expires:now+lifetime};
    spawn(from, 'transit', now, lifetime, ['📦','配送中']);
    if (variant === 2) spawn(take(doors), 'boss', now, lifetime);
  }

  function advanceDelivery(now) {
    if (!delivery || now < delivery.at) return;
    const {from, to, expires} = delivery;
    delivery = null;
    clearSlot(from);
    if (expires > now) spawn(to, 'express', now, expires-now, ['📦','可收件']);

  }

  function openBento(doors, now, lifetime, variant) {
    const ingredients = [0,1,2];
    const missing = ingredients.filter(item => !round.ingredients.has(item));
    const first = pick(missing);
    const other = ingredients.filter(item => item !== first);
    const chosen = variant === 0 ? ingredients : [first, take(other)];
    for (const item of chosen) spawn(take(doors), 'ingredient', now, lifetime, bentoItems[item], item);
    if (variant === 2) spawn(take(doors), 'boss', now, lifetime);
  }

  function openExtraWave(mechanic, doors, now) {
    const variant = stages[level].mechanics ? (mechanic === 'bento' ? 0 : 1) : phaseIndex;
    if (mechanic === 'reverse') { openMemory(doors, now, true, variant); return; }
    const intervals = {pair:[2550,2250,1950], express:[2300,1910,1650], bento:[2240,1780,1530]};
    const interval = intervals[mechanic][variant];
    const lifetime = interval - 100;
    if (mechanic === 'pair') openPair(doors, now, lifetime, variant+1);
    else if (mechanic === 'express') openDelivery(doors, now, lifetime, variant);
    else openBento(doors, now, lifetime, variant);
    nextWave = now + interval;

  }

  function openCampaignWave(now, remaining) {
    const doors = slots.map((_, index) => index);
    const stage = stages[level];
    while (phaseIndex + 1 < stage.times.length && roundLength - remaining >= stage.times[phaseIndex + 1] * 1000) {
      phaseIndex++;
    }
    wave++;
    slots.forEach((slot, index) => { if (slot.expires) clearSlot(index, true); });
    if (level === 3) { openMemory(doors, now); return; }
    const mechanic = activeMechanic();
    if (mechanic) { openExtraWave(mechanic, doors, now); return; }

    const interval = [
      [1550,1350,1100], [1450,1230,1020], [1760,1540,1320], [], [1260,1160,1390,920]
    ][level][phaseIndex];
    const lifetime = interval - 105;
    const spawnItem = kind => spawn(take(doors), kind, now, lifetime);
    if (level === 0) {
      spawnItem('snack');
      if (phaseIndex) spawnItem('snack');
    } else if (level === 1) {
      spawnItem(wave % 7 === 0 ? 'gold' : 'snack');
      if (phaseIndex || wave % 3 === 0) spawnItem('boss');
      if (phaseIndex === 2 && wave % 2 === 0) spawnItem('boss');
      if (!round.shield && wave % 6 === 0) spawnItem('shield');
    } else if (level === 2) {
      openOrder(doors, now, lifetime, phaseIndex + 2);
    } else if (phaseIndex === 2) {
      openOrder(doors, now, lifetime, 3);
    } else if (phaseIndex === 3 && remaining <= 5000 && !finalGold) {
      finalGold = true;
      spawnItem('gold');
      spawnItem('gold');
      spawnItem('boss');
    } else {
      spawnItem(wave % 5 === 0 ? 'gold' : 'snack');
      if (phaseIndex !== 1 || wave % 3 === 0) spawnItem('snack');
      if (phaseIndex) spawnItem('boss');
    }
    nextWave = now + interval;

  }

  function tick(now) {
    if (mode !== 'playing') return;
    const remaining = Math.max(0, endsAt - now);
    if (!remaining) { finish(); return; }
    if (memory) updateMemory(now);
    advanceDelivery(now);
    slots.forEach((slot, index) => {
      if (slot.expires && now >= slot.expires) clearSlot(index, true);
    });
    if (now >= nextWave) {
      if (game === 'quick') openQuickWave(now, remaining);
      else openCampaignWave(now, remaining);
    }
  }

  function collectExtra(target) {
    switch (target.kind) {
      case 'pair':
        if (!round.pairHalf) {
          round.pairHalf = true;
          feedback = '再点一份同口味。';
          return {points:'已选', effect:'hit'};
        }
        round.pairs++;
        round.score += 30;
        feedback = '配成一对！';
        return {points:'+30', effect:'hit'};
      case 'mismatch':
        round.errors++;
        slots.forEach((slot,index) => {
          if (slot.target && (slot.target.kind === 'pair' || slot.target.kind === 'mismatch')) clearSlot(index);
        });
        feedback = '这组口味不同，下一轮再试。';
        return {points:'错配', effect:'miss'};
      case 'transit':
        round.errors++;
        delivery = null;
        feedback = '包裹还没停稳，这件漏接了。';
        return {points:'太早', effect:'miss'};
      case 'express':
        round.delivered++;
        round.score += 20;
        feedback = '签收成功！';
        return {points:'+20', effect:'hit'};
      case 'ingredient':
        if (round.ingredients.has(target.ingredient)) {
          round.errors++;
          feedback = '这种已经有了，找下一种。';
          return {points:'重复', effect:'miss'};
        }
        round.ingredients.add(target.ingredient);
        if (round.ingredients.size < bentoItems.length) {
          feedback = `已装 ${bentoItems[target.ingredient][1]}。`;
          return {points:'入盒', effect:'hit'};
        }
        round.ingredients.clear();
        round.bentos++;
        round.score += 35;
        feedback = '三种食材集齐，便当出餐！';
        return {points:'+35', effect:'hit'};
      default:
        return null;
    }
  }

  function tap(index) {
    if (mode !== 'playing') return;
    const now = clock();
    if (now >= endsAt) return;
    if (memory) { guessDoor(index, now); return; }
    advanceDelivery(now);
    const slot = slots[index];
    if (!slot.target || now >= slot.expires) return;
    const {kind} = slot.target;
    let effect = 'hit';
    let points = '';
    const extra = collectExtra(slot.target);
    if (extra) {
      ({points, effect} = extra);
    } else if (kind === 'boss') {
      if (round.shield) {
        round.shield = false;
        points = '挡住';
        feedback = '通行证抵挡了一次巡逻。';
      } else {
        round.score = Math.max(0, round.score - 15);
        round.bosses++;
        round.streak = 0;
        effect = 'miss';
        points = '−15';
        feedback = '老板发现你了！';
      }
    } else if (kind === 'shield') {
      round.shield = true;
      points = '入手';
      feedback = '通行证到手，能挡一次巡逻。';
    } else if (kind === 'decoy') {
      round.decoys++;
      round.streak = 0;
      effect = 'miss';
      points = '错单';
      feedback = '口味点错了，订单还在。';
    } else {
      const base = kind === 'gold' ? 25 : kind === 'order' ? 20 : 10;
      const gain = game === 'campaign' && level === 4 && phaseIndex === 3 ? base * 2 : base;
      round.score += gain;
      points = `+${gain}`;
      round.streak++;
      round.caught++;
      round.longest = Math.max(round.streak, round.longest);
      if (kind === 'order') {
        round.orders++;
        slots.forEach((other, otherIndex) => {
          if (other.target && other.target.kind === 'decoy') clearSlot(otherIndex);
        });
        feedback = '交单成功，下一份换口味！';
      } else {
        feedback = round.streak >= 2 ? `${round.streak} 连击！` : '零食到手！';
      }
    }

    showSlotFeedback(index, now, kind === 'gold' ? 'hit bonus' : effect, points);

  }

  function resetRound() {
    round = {score:0, caught:0, bosses:0, orders:0, decoys:0, streak:0, longest:0, boards:0, errors:0, shield:false,
      pairs:0, pairHalf:false, delivered:0, bentos:0, ingredients:new Set()};
    wave = 0;
    lastMain = -1;
    finalGold = false;
    phaseIndex = 0;
    memory = null;
    delivery = null;
    slots.forEach((_, index) => clearSlot(index));
    roundLength = (game === 'campaign' ? stages[level].seconds : 30) * 1000;
    feedback = '';
  }

  function showCard(icon, title, copy, label, challenge = '') {
    card = {icon, title, copy, label, challenge};
  }

  function select(nextGame, nextLevel = level) {
    if (mode === 'playing' || mode === 'paused' || nextLevel < 0 || nextLevel > cleared || nextLevel >= stages.length) return;
    game = nextGame;
    level = nextLevel;
    mode = 'ready';
    resetRound();
    const stage = stages[level];
    if (game === 'quick') {
      showCard('🍩', '午休还剩 30 秒', '看到零食就点，柜门会越开越快。', '开抢');
    } else {
      showCard(stage.icon, `第 ${level+1} 关 · ${stage.title}`, stage.goal, '开始闯关', `★ 额外挑战 · ${stage.star}`);
    }
  }

  function toggleChapter() {
    if (level >= chapterSize) select('campaign', chapterSize-1);
    else if (cleared >= chapterSize) select('campaign', Math.min(cleared, stages.length-1));
  }

  function start() {
    resetRound();
    nextWave = clock();
    endsAt = nextWave + roundLength;
    mode = 'playing';
    card = null;
    tick(nextWave);
  }

  function finish() {
    mode = 'finished';
    memory = null;
    delivery = null;
    slots.forEach((_, index) => clearSlot(index));
    feedback = '';
    resultAction = start;
    if (game === 'campaign') { finishStage(); return; }
    const record = round.score > best;
    if (record) {
      best = round.score;
      write(bestKey, best);
    }
    showCard(record ? '🏆' : '☕', `${round.score} 分${record ? ' · 新纪录' : ''}`, `抢到 ${round.caught} 份零食 · 最长 ${round.longest} 连击`, '再来一局');
  }

  function finishStage() {
    const stage = stages[level];
    if (!stage.pass(round)) {
      const title = level === 1 && round.bosses > 2 ? '被老板发现太多次' : '差一点过关';
      showCard('☕', title, stage.progress(round), '重试本关');
      onSound('miss');
      return;
    }
    cleared = Math.max(cleared, level + 1);
    const earned = stage.earnsStar(round);
    if (earned) stars.add(level);
    write(campaignKey, {cleared, stars:[...stars]});

    const last = level === stages.length - 1;
    const title = last ? '十关全部通关！' : `第 ${level + 1} 关通过`;
    const copy = last ? `本关 ${round.score} 分 · 已获得 ${stars.size} 颗挑战星` : `本关 ${round.score} 分 · 已解锁${stages[level + 1].title}`;
    if (!last) resultAction = () => select('campaign', level + 1);
    showCard(earned ? '⭐' : '🏆', title, copy, last ? '再玩本关' : '下一关', earned ? '★ 获得挑战星' : '');
    onSound('pass');
  }

  function pause() {
    if (mode !== 'playing') return;
    pausedAt = clock();
    if (pausedAt >= endsAt) { finish(); return; }
    mode = 'paused';
    showCard('☕','歇一会儿','柜门和倒计时都暂停了。','继续摸鱼');
  }

  function action() {
    if (mode === 'paused') resume();
    else if (mode === 'finished') resultAction();
    else if (mode === 'ready') start();
  }

  function snapshot(now) {
    const stage = stages[level];
    const active = mode === 'playing' || mode === 'paused';
    const status = active ? stage.progress(round) : `${stage.difficulty} · ${stage.seconds} 秒`;
    let phase = active ? stage.phases[phaseIndex] : '';
    if (active && level === 1) phase += ` · ${round.shield ? '持有通行证' : '无通行证'}`;
    if (active && (level === 2 || (level === 4 && phaseIndex === 2))) phase += ` · 订单 ${currentRecipe().join(' ')}`;
    if (memory && active) {
      const prompt = memory.sequence ? '从大到小' : '找出藏点';
      phase += memory.revealing ? ' · 先记位置' : ` · ${prompt} ${memory.found.size}/${memory.spots.size}`;
    }
    if (active && activeMechanic() === 'bento') {
      phase += ` · ${bentoItems.map(([, name],index) => `${name}${round.ingredients.has(index) ? '✓' : '□'}`).join(' · ')}`;
    }
    const remaining = mode === 'ready' ? roundLength : mode === 'finished' ? 0
      : Math.max(0, endsAt-(mode === 'paused' ? pausedAt : now));
    return {mode, game, level, cleared, stars, best, slots, memory, card, feedback, status, phase,
      score:round.score, remaining, roundLength, chapterSize, stageCount:stages.length};
  }



  function resume() {
    const elapsed = clock() - pausedAt;
    endsAt += elapsed;
    nextWave += elapsed;
    if (memory) {
      memory.revealAt += elapsed;
      memory.endsAt += elapsed;
    }
    if (delivery) {
      delivery.at += elapsed;
      delivery.expires += elapsed;
    }
    slots.forEach(slot => { if (slot.expires) slot.expires += elapsed; });
    mode = 'playing';
    card = null;
  }

  select('campaign');
  return {action, pause, select, toggleChapter, tap, tick, snapshot};
}

module.exports = {createGame};
