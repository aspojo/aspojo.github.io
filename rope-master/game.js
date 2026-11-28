(() => {
  'use strict';

  const byId = id => document.getElementById(id);
  const format = n => String(n).padStart(2, '0');
  const storageKey = 'knot-studio.play.v1';
  const catalog = {
    rope: {
      name: '经典解绳', rules: window.RopePuzzles, renderer: window.RopeBoard,
      category: '绳结解谜', english: 'ROPE PUZZLE',
      subtitle: '移动绳扣，理顺每一根交错的彩绳。',
      guide: '将下方绳扣移到同色底孔，中间的空孔可临时放置。',
      help: [
        '每根绳子的上端都固定在棋盘上。底排的小色条标出了同色绳扣的目标孔。',
        '拖动圆形绳扣到空孔，或先点绳扣，再点空孔。目标被占时，可先借用中间一排周转。',
        '把所有绳扣放进各自的底孔，让绳子垂直分开，即可过关。'
      ],
      initial: level => level.ropes,
      apply: (ropes, pin, to) => ropes.map((rope, i) => i === (pin - 1) / 2
        ? {color: rope.color, ends: [rope.ends[0], to]} : rope),
      metric: ropes => window.RopePuzzles.crossings(ropes),
      metricLabel: '交叉数', metricIcon: 'cross'
    },
    plate: {
      name: '拆解螺孔', rules: window.PlatePuzzles, renderer: window.PlateBoard,
      category: '螺孔解谜', english: 'SCREW PUZZLE',
      subtitle: '移动螺丝，让层层叠住的金属板依次脱落。',
      guide: '将螺丝移入露出的空孔，移走最后一颗固定螺丝即可卸下金属板。',
      help: [
        '点选固定金属板的螺丝，再点一个外露的空孔。也可以直接拖动。',
        '多块金属板可以共用一颗螺丝。失去所有固定螺丝的金属板会掉落，露出更多空孔。',
        '安排好拆解顺序，卸下全部金属板即可过关。'
      ],
      initial: level => level.board,
      apply: (board, pin, to) => window.PlatePuzzles.move(board, pin, to),
      metric: board => board.plates.length,
      metricLabel: '剩余板件', metricIcon: 'plates'
    }
  };
  const colorNames = {coral:'珊瑚红', gold:'金黄', aqua:'青绿', lavender:'淡紫', sky:'天蓝'};

  function load() {
    try { return JSON.parse(localStorage.getItem(storageKey)) || {}; }
    catch { return {}; }
  }
  const saved = load();
  let mode = saved.mode === 'plate' ? 'plate' : 'rope';
  let sound = saved.sound !== false;
  const sessions = {};
  for (const key of Object.keys(catalog)) {
    const s = saved.sessions?.[key] || {};
    const count = catalog[key].rules.levels.length;
    sessions[key] = {
      level: Number.isInteger(s.level) && s.level >= 0 && s.level < count ? s.level : 0,
      runs: s.runs && typeof s.runs === 'object' ? s.runs : {},
      done: Array.isArray(s.done) ? [...new Set(s.done.filter(i => Number.isInteger(i) && i >= 0 && i < count))] : []
    };
  }
  let model, renderer, history, states, selected = null, hint = null;
  let audioContext;
  const dialog = byId('dialog');
  let pressedInDialog = false;
  const active = () => catalog[mode];
  const session = () => sessions[mode];
  const level = () => active().rules.levels[session().level];
  const solved = () => active().rules.solved(model);
  const message = text => { byId('message').textContent = text; };

  function save() {
    try { localStorage.setItem(storageKey, JSON.stringify({mode, sound, sessions})); }
    catch { /* Gameplay also works when browser storage is unavailable. */ }
  }

  function playTone(type) {
    if (!sound) return;
    try {
      const Audio = window.AudioContext || window.webkitAudioContext;
      audioContext ||= new Audio();
      const context = audioContext;
      if (context.state === 'suspended') context.resume().catch(() => {});
      const notes = type === 'won' ? [392,494,587,784] : type === 'undo' ? [246] : [mode === 'rope' ? 392 : 550];
      notes.forEach((hz, i) => {
        const oscillator = context.createOscillator(), gain = context.createGain();
        const start = context.currentTime + i * .09;
        oscillator.type = mode === 'rope' ? 'sine' : 'triangle';
        oscillator.frequency.setValueAtTime(hz, start);
        gain.gain.setValueAtTime(.0001, start);
        gain.gain.exponentialRampToValueAtTime(.09, start + .008);
        gain.gain.exponentialRampToValueAtTime(.0001, start + .22);
        oscillator.connect(gain).connect(context.destination);
        oscillator.start(start); oscillator.stop(start + .23);
      });
    } catch { /* Audio may be disabled by browser preferences. */ }
  }

  function drawBoard() {
    renderer.setState(mode === 'rope' ? {ropes:model, selected, hint} : {board:model, selected, hint});
  }
  function update() {
    const number = session().level, total = active().rules.levels.length;
    const finished = solved();
    byId('level-no').textContent = format(number + 1);
    byId('level-total').textContent = format(total);
    byId('level-name').textContent = level().title;
    byId('difficulty').textContent = level().difficulty;
    byId('board-number').textContent = 'BOARD Nº ' + format(number + 1);
    byId('board-status').textContent = finished ? '本关已完成' : '游戏进行中';
    byId('metric').textContent = active().metric(model);
    byId('moves').textContent = history.length;
    byId('undo').disabled = history.length === 0;
    byId('hint').querySelector('span').textContent = finished ? number + 1 === total ? '查看关卡' : '下一关' : '提示一步';
    window.RopeArt.icon(byId('hint').querySelector('i'), finished ? 'flag' : 'bulb');
    byId('completion-count').textContent = '已完成 ' + session().done.length + ' / ' + total + ' 关';
    const segments = active().rules.levels.map((_, i) => {
      const mark = document.createElement('b');
      mark.className = i === number ? 'current' : session().done.includes(i) ? 'done' : '';
      return mark;
    });
    byId('segments').replaceChildren(...segments);
    drawBoard();
  }

  function resetSelection() {
    selected = hint = null;
    message(solved() ? '本关已完成，可以查看棋盘或继续下一关。' : active().guide);
  }
  function enterLevel(index) {
    const s = session(), game = active();
    s.level = index;
    model = game.initial(level());
    history = [];
    states = [model];
    const moves = Array.isArray(s.runs[index]) ? s.runs[index] : [];
    for (const step of moves) {
      if (!step || game.rules.solved(model) || !game.rules.canMove(model, step.pin, step.to)) break;
      model = game.apply(model, step.pin, step.to);
      history.push({pin:step.pin, to:step.to}); states.push(model);
    }
    s.runs[index] = history;
    resetSelection();
    update();
    save();
  }

  function select(pin) {
    if (solved()) return;
    selected = pin;
    if (hint?.pin !== pin) hint = null;
    if (!hint) message(mode === 'rope' ? '已选中' + colorNames[model[(pin - 1) / 2].color] + '绳扣，点一个空孔放下。' : '已选中螺丝，点一个露出的空孔放下。');
    drawBoard();
  }
  function drop(pin, to) {
    const game = active();
    if (solved()) return;
    if (!game.rules.canMove(model, pin, to)) {
      message(mode === 'rope' ? '把绳扣放在中间或底排的空孔里。' : '这个位置无法放入螺丝，请选一个露出的空孔。');
      drawBoard();
      return;
    }
    model = game.apply(model, pin, to);
    history.push({pin,to}); states.push(model);
    resetSelection();
    const won = solved();
    if (won && !session().done.includes(session().level)) session().done.push(session().level);
    if (!won && mode === 'rope' && game.metric(model) === 0) message('交叉已解开！把剩余绳扣移到底排对应色条的位置。');
    update(); save();
    playTone(won ? 'won' : 'move');
    if (won) showWin();
  }
  function changeMode(key) {
    if (renderer) renderer.destroy();
    mode = key;
    const game = active();
    const canvas = byId('board');
    canvas.setAttribute('aria-label', game.name + '棋盘。方向键移动，回车选择，Esc 取消。');
    renderer = new game.renderer(canvas, {select, drop, cancel() { resetSelection(); drawBoard(); }});
    document.querySelectorAll('[data-mode]').forEach(button => {
      const current = button.dataset.mode === mode;
      button.classList.toggle('active', current);
      button.setAttribute('aria-pressed', current);
      window.RopeArt.icon(button.querySelector('i'));
    });
    byId('hero-category').textContent = game.category;
    byId('hero-en').textContent = game.english;
    byId('subtitle').textContent = game.subtitle;
    byId('metric-label').textContent = game.metricLabel;
    window.RopeArt.icon(byId('metric-icon'), game.metricIcon);
    enterLevel(session().level);
  }
  function next() {
    if (dialog.open) dialog.close();
    if (session().level + 1 < active().rules.levels.length) enterLevel(session().level + 1);
    else showLevels();
  }
  function giveHint() {
    if (solved()) return next();
    hint = active().rules.hint(model);
    selected = null;
    if (hint) {
      const column = 'ABCDE'[hint.to % 5];
      if (mode === 'rope') {
        const name = colorNames[model[(hint.pin - 1) / 2].color];
        message('把' + name + '绳扣移到 ' + column + ' 列' + (hint.to >= 15 ? '底排' : '中间') + '的光圈处。');
      } else message('把标出的螺丝移到 ' + column + ' 列的目标光圈处。');
    } else message('当前摆法已经没有解，可撤销上一步或重开本关。');
    drawBoard();
  }
  function undo() {
    if (!history.length) return;
    history.pop(); states.pop(); model = states[states.length - 1];
    resetSelection(); update(); save(); playTone('undo');
    message('已撤销上一步。');
  }
  function restart() {
    if (dialog.open) dialog.close();
    session().runs[session().level] = [];
    enterLevel(session().level);
    message('本关已重新开始。' + active().guide);
  }
  function openDialog(tag, title) {
    pressedInDialog = false;
    byId('dialog-tag').textContent = tag;
    byId('dialog-heading').textContent = title;
    const body = byId('dialog-content');
    body.replaceChildren();
    if (!dialog.open) dialog.showModal();
    return body;
  }
  function element(tag, text, cls) {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (cls) node.className = cls;
    return node;
  }
  function action(label, fn, cls = 'primary') {
    const button = element('button', label, cls);
    button.addEventListener('click', fn);
    return button;
  }
  function showHelp() {
    const body = openDialog(active().name, '玩法说明');
    const list = element('ol', '', 'help-list');
    for (const line of active().help) list.append(element('li', line));
    const actions = element('div', '', 'dialog-actions');
    actions.append(action('开始游戏', () => dialog.close()));
    body.append(list, element('p', '不限时间和步数。使用键盘时，按方向键移动，回车选择，Esc 取消。'), actions);
  }
  function showLevels() {
    const body = openDialog(active().name, '选择关卡');
    const picker = element('div', '', 'level-picker');
    active().rules.levels.forEach((entry, i) => {
      const done = session().done.includes(i);
      const button = action('', () => { dialog.close(); enterLevel(i); }, 'level-option');
      button.setAttribute('aria-current', i === session().level);
      button.setAttribute('aria-label', '第 ' + (i+1) + ' 关，' + entry.title + (done ? '，已完成' : ''));
      button.append(element('b', format(i + 1) + (done ? ' ✓' : '')), element('small', entry.title));
      picker.append(button);
    });
    body.append(picker);
  }
  function showWin() {
    const last = session().level === active().rules.levels.length - 1;
    const body = openDialog('完成第 ' + format(session().level + 1) + ' 关', mode === 'rope' ? '绳结解开了！' : '板件全部卸下！');
    const actions = element('div', '', 'dialog-actions');
    actions.append(action('再玩一次', restart, 'secondary'), action(last ? '查看关卡' : '下一关', next));
    body.append(element('p', '你用 ' + history.length + ' 步完成了「' + level().title + '」。'), actions);
  }
  function updateSound() {
    const button = byId('sound');
    const label = sound ? '关闭音效' : '开启音效';
    button.title = label; button.setAttribute('aria-label', label); button.setAttribute('aria-pressed', sound);
    window.RopeArt.icon(button.querySelector('i'), sound ? 'volume' : 'mute');
  }
  byId('sound').addEventListener('click', () => { sound = !sound; updateSound(); save(); playTone('move'); });
  byId('help').addEventListener('click', showHelp);
  byId('levels').addEventListener('click', showLevels);
  byId('close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('pointerdown', event => {
    pressedInDialog = true;
    if (event.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();
  });
  // A touch that finishes the puzzle can send its following click to the newly opened dialog.
  dialog.addEventListener('click', event => {
    if (event.detail > 0 && !pressedInDialog) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
    pressedInDialog = false;
  }, true);
  byId('hint').addEventListener('click', giveHint);
  byId('undo').addEventListener('click', undo);
  byId('restart').addEventListener('click', () => {
    if (!history.length) return restart();
    const body = openDialog(active().name, '重新开始本关？');
    const actions = element('div', '', 'dialog-actions');
    actions.append(action('继续游戏', () => dialog.close(), 'secondary'), action('重新开始', restart));
    body.append(element('p', '本关' + (mode === 'rope' ? '绳扣' : '螺丝') + '将回到初始位置，步数归零。'), actions);
  });
  document.querySelectorAll('[data-mode]').forEach(button => button.addEventListener('click', () => {
    if (button.dataset.mode !== mode) changeMode(button.dataset.mode);
  }));
  updateSound();
  changeMode(mode);
})();
