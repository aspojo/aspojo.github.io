(() => {
  'use strict';
  const questions = window.QUESTIONS, days = [...new Set(questions.map(q => q.day))];
  const key = 'little-math:nov16-22:v1', page = document.body.dataset.page;
  const app = document.querySelector('#app'), letters = ['A', 'B', 'C'];
  const requestedDay = Number(new URLSearchParams(location.search).get('day') || location.hash.match(/^#day-(\d+)$/)?.[1]);
  let state, activeDay, storageOK = true, filter = 'all';
  const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const math = value => esc(value).replace(/[□△○☆]/g, shape => `<span class="math-symbol">${shape}</span>`);
  const dayQuestions = day => questions.filter(q => q.day === day);
  const answered = list => list.filter(q => Number.isInteger(state.answers[q.id])).length;
  const submitted = day => state.submittedDays[day] === true;
  const correct = day => dayQuestions(day).filter(q => state.answers[q.id] === q.answer).length;
  const score = day => Math.round(correct(day) / dayQuestions(day).length * 100);
  const dayURL = (type, day) => `${type}.html?day=${day}`;
  const nextDay = () => days.find(d => !submitted(d) && answered(dayQuestions(d))) || days.find(d => !submitted(d)) || days[0];
  const reviewDay = () => days.find(d => submitted(d)) || nextDay();
  function read() {
    state = {answers: {}, submittedDays: {}};
    try {
      const saved = JSON.parse(localStorage.getItem(key));
      if (saved && typeof saved.answers === 'object' && saved.answers) {
        questions.forEach(q => {
          const value = saved.answers[q.id];
          if (Number.isInteger(value) && value >= 0 && value < q.options.length) state.answers[q.id] = value;
        });
        days.forEach(day => {
          // Keep existing selections and split a legacy weekly submission into daily results.
          if ((saved.submitted === true || saved.submittedDays?.[day] === true) && answered(dayQuestions(day)) === dayQuestions(day).length) state.submittedDays[day] = true;
        });
      }
    } catch (error) {
      if (error instanceof SyntaxError) return;
      storageOK = false;
    }
  }
  function save() {
    try {
      localStorage.setItem(key, JSON.stringify(state));
      storageOK = true;
    } catch { storageOK = false; }
    updateStorage();
    return storageOK;
  }
  function updateStorage() {
    document.querySelector('#storage-warning').hidden = storageOK;
    const status = document.querySelector('#save-status');
    if (status) status.textContent = storageOK ? '作答已自动保存到当前浏览器' : '当前无法保存，关闭页面后作答可能丢失';
  }
  function progressMarkup(list) {
    return `<div class="progress" role="progressbar" aria-label="作答进度" aria-valuemin="0" aria-valuemax="${list.length}" aria-valuenow="${answered(list)}"><span style="width:${answered(list) / list.length * 100}%"></span></div>`;
  }
  function resultMarkup() {
    const total = dayQuestions(activeDay).length;
    return `<section class="result-panel" id="result" tabindex="-1" aria-label="当天交卷成绩">
      <div class="score">${score(activeDay)}<small> / 100 分</small></div>
      <div><h2>${correct(activeDay) === total ? '今天全部答对，真棒！' : '今天完成啦！一起看看解题方法。'}</h2>
      <p>11 月 ${activeDay} 日 · 答对 ${correct(activeDay)} 题 · 答错 ${total - correct(activeDay)} 题<br>每题 ${100 / total} 分，当天满分 100 分。</p></div>
      <div class="actions">${page === 'practice' ? `<a class="button" href="${dayURL('solutions', activeDay)}">查看当天解析 →</a>` : ''}<button type="button" class="button secondary" data-retry>重练当天</button></div>
    </section>`;
  }
  function home() {
    const count = answered(questions), doneDays = days.filter(submitted).length;
    return `<section class="hero with-art"><span class="eyebrow">LITTLE MATH · 一年级题库</span>
      <h1>每天两题，<br><em>慢慢变厉害。</em></h1><p class="muted">从一个小问题开始，发现数学里的小秘密。</p>
      <div class="hero-art" aria-hidden="true"><span class="shape circle">○</span><span class="shape square">＋</span><span class="shape star">☆</span></div></section>
      <section class="panel overview" aria-label="本周试题进度"><div><div class="tags"><span class="tag">一年级 · 数学</span><span class="tag soft">11 月 16 日 — 22 日</span><span class="tag result">${doneDays ? `已交卷 ${doneDays} / 7 天` : count ? '练习中' : '准备开始'}</span></div>
      <h2>画图求未知数</h2><p class="muted">7 天练习 · 每天 2 题 · 每天独立交卷、查看解析</p>${progressMarkup(questions)}
      <div class="progress-copy"><span>已作答 ${count} / 14 题</span><span>已完成 ${doneDays} / 7 天</span></div></div><div class="counter"><strong>${Math.round(doneDays / days.length * 100)}<small>%</small></strong><small>本周交卷进度</small></div></section>
      <div class="entries"><a class="entry primary" href="${dayURL('practice', nextDay())}"><span class="entry-icon" aria-hidden="true">✎</span><div><h3>${doneDays === days.length ? '查看作答' : count ? '继续练习' : '开始练习'}</h3><p>每天独立交卷</p></div><span class="arrow">↗</span></a>
      <a class="entry" href="${dayURL('solutions', reviewDay())}"><span class="entry-icon" aria-hidden="true">≡</span><div><h3>答案解析</h3><p>${doneDays ? '查看解题思路' : '当天交卷看解析'}</p></div><span class="arrow">↗</span></a></div>
      <section aria-labelledby="daily-heading"><div class="section-head"><div><h2 id="daily-heading">我的每日练习</h2><p>选择一天练习，提交当天即可查看成绩和解析。</p></div><span class="muted">7 天</span></div>
      <div class="filters" role="group" aria-label="按完成进度筛选">${[['all','全部'],['todo','未开始'],['doing','进行中'],['done','已完成']].map(([value,label]) => `<button data-filter="${value}" aria-pressed="${filter === value}">${label}</button>`).join('')}</div><div class="days" id="days">${dayCards()}</div></section>`;
  }
  function dayCards() {
    return days.map((day, index) => {
      const list = dayQuestions(day), count = answered(list), done = submitted(day), status = done ? 'done' : count ? 'doing' : 'todo';
      if (filter !== 'all' && status !== filter) return '';
      return `<a class="day-card" href="${dayURL('practice', day)}"><small>DAY ${String(index + 1).padStart(2, '0')} · ${list.length} 题</small><h3>11 月 ${day} 日</h3><div class="day-status"><span>${done ? '已交卷' : count === list.length ? '待交卷' : count ? '进行中' : '未开始'}</span><b>${done ? score(day) + ' 分' : count + ' / ' + list.length}</b></div><div class="progress"><span style="width:${count / list.length * 100}%"></span></div></a>`;
    }).join('') || '<p class="empty">这个进度下还没有练习，换个筛选看看吧。</p>';
  }
  function questionMarkup(q, index) {
    const selected = state.answers[q.id], showResult = submitted(activeDay), right = selected === q.answer;
    return `<fieldset class="question" id="q-${q.id}" ${showResult ? 'disabled' : ''}><legend><span class="number">第 ${index + 1} 题</span>${math(q.text)}</legend><div class="question-body">
      ${q.equations ? `<div class="equations">${q.equations.map(e => `<span>${math(e)}</span>`).join('')}</div>` : ''}
      <div class="options">${q.options.map((option, i) => `<label class="option${showResult && i === q.answer ? ' correct' : showResult && i === selected ? ' wrong' : ''}"><input type="radio" name="${q.id}" value="${i}" ${selected === i ? 'checked' : ''}><b>${letters[i]}.</b><span>${math(option)}</span>${showResult && i === q.answer ? '<span class="choice-mark">✓ 正确答案</span>' : showResult && i === selected ? '<span class="choice-mark">× 你的答案</span>' : ''}</label>`).join('')}</div>
      ${showResult ? `<div class="feedback${right ? '' : ' is-wrong'}"><strong>${right ? '✓ 回答正确' : `× 回答错误 · 你选了 ${letters[selected]}`} · 正确答案：${letters[q.answer]}（${math(q.options[q.answer])}）</strong><p>${math(q.explanation)}</p></div>` : ''}
      </div></fieldset>`;
  }
  function paper() {
    const review = page === 'solutions', list = dayQuestions(activeDay), done = submitted(activeDay);
    const followingDay = days.find(d => d > activeDay && !submitted(d)) || days.find(d => !submitted(d));
    const dayNav = `<nav class="jump" aria-label="选择练习日期">${days.map(d => `<a href="${dayURL(review ? 'solutions' : 'practice', d)}" data-day="${d}" ${d === activeDay ? 'aria-current="page"' : ''}>11/${d}</a>`).join('')}</nav>`;
    const header = `<nav class="breadcrumbs" aria-label="面包屑"><a href="index.html">← 返回题库</a> / ${review ? '当天解析' : '每日一练'}</nav><span class="eyebrow">一年级数学 · 11 月 ${activeDay} 日</span><h1 class="page-title">${review ? '当天答案解析' : '画图求未知数'}</h1><p class="intro">${review ? '每天独立交卷、查看解析，看看每一步是怎样想出来的。' : `今天共 ${list.length} 道单选题。作答自动保存，完成今天的题目就可以交卷、查看解析。`}</p>`;
    const navigation = `<div class="sticky-progress"><div class="progress-copy"><span id="answer-count"></span>${review && !done ? '' : `<a href="${done ? '#result' : '#submit-area'}">${done ? '查看当天成绩 ↓' : '前往当天交卷 ↓'}</a>`}</div><div id="paper-progress">${progressMarkup(list)}</div>${dayNav}</div>`;
    if (review && !done) return `${header}${navigation}<section class="panel gate"><span class="eyebrow">先试一试，再看解析</span><h2>提交今天的练习后，即可查看解析。</h2><p>11 月 ${activeDay} 日已作答 ${answered(list)} / ${list.length} 题，完成并提交当天就能查看答案和成绩。</p><a class="button" href="${dayURL('practice', activeDay)}">去${answered(list) ? '继续' : '开始'}当天练习 →</a></section>`;
    return `${header}${navigation}${done ? resultMarkup() : ''}<form id="paper-form" novalidate><section class="day-section" id="day-${activeDay}" aria-labelledby="day-heading"><div class="day-heading"><h2 id="day-heading">11 月 ${activeDay} 日</h2><span>每日一练 · ${list.length} 道题</span></div>${list.map(questionMarkup).join('')}</section>
      <div class="submit-panel panel" id="submit-area">${done ? `<h2>今天的练习完成啦！</h2><p>${storageOK ? '当天答案、成绩和解析已保存，可以随时回来查看。' : '当前浏览器无法保存，请保留页面以查看本次成绩。'}</p><div class="actions">${followingDay ? `<a class="button" href="${dayURL('practice', followingDay)}">练习 11 月 ${followingDay} 日 →</a>` : '<a class="button" href="index.html">返回题库</a>'}<button type="button" class="button secondary" data-retry>重练当天</button></div>` : `<h2>今天的题目做完了吗？</h2><p>当天独立评分，每题 ${100 / list.length} 分。提交后立即显示正确答案和解析。</p><button class="button" type="submit">提交今天的练习 →</button><div id="submit-message" class="status error" role="alert"></div>`}</div></form>`;
  }
  function updateProgress() {
    const count = document.querySelector('#answer-count');
    if (!count) return;
    const list = dayQuestions(activeDay);
    count.textContent = `当天已作答 ${answered(list)} / ${list.length} 题${submitted(activeDay) ? ' · 已交卷' : ''}`;
    document.querySelector('#paper-progress').innerHTML = progressMarkup(list);
    document.querySelectorAll('[data-day]').forEach(link => link.classList.toggle('done', submitted(+link.dataset.day)));
  }
  function render() {
    if (page !== 'home') document.title = `11 月 ${activeDay} 日 · ${page === 'solutions' ? '答案解析' : '每日练习'}`;
    app.innerHTML = `<header class="top"><div class="top-inner"><a href="index.html" class="brand"><span class="brand-mark" aria-hidden="true">＋</span>小小数学家</a><span class="top-note">每天一点，进步看得见</span></div></header><div class="notice" id="storage-warning" role="alert" hidden>浏览器未能保存记录。请允许网站使用本地存储；当前作答可能在关闭页面后丢失。</div><main>${page === 'home' ? home() : paper()}<div class="status" id="save-status" role="status" aria-live="polite"></div><footer class="footnote">每天的答案和成绩独立保存到当前设备的当前浏览器。<br>使用同一网址再次打开，即可继续。</footer></main>`;
    updateProgress(); updateStorage();
  }
  app.addEventListener('change', event => {
    const input = event.target;
    if (!input.matches('input[type=radio]') || submitted(activeDay)) return;
    state.answers[input.name] = Number(input.value);
    save(); updateProgress();
    document.querySelector('#submit-message').textContent = '';
  });
  app.addEventListener('submit', event => {
    event.preventDefault();
    if (submitted(activeDay)) return;
    const list = dayQuestions(activeDay), missing = list.find(q => !Number.isInteger(state.answers[q.id]));
    if (missing) {
      document.querySelector('#submit-message').textContent = `今天还有 ${list.length - answered(list)} 题未作答，请做完后再提交。`;
      document.querySelector(`[name="${missing.id}"]`).focus();
      return;
    }
    state.submittedDays[activeDay] = true;
    save(); render();
    document.querySelector('#result').focus();
  });
  app.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.hasAttribute('data-filter')) {
      filter = button.dataset.filter;
      document.querySelectorAll('[data-filter]').forEach(b => b.setAttribute('aria-pressed', b === button));
      document.querySelector('#days').innerHTML = dayCards();
    }
    if (button.hasAttribute('data-retry') && confirm(`重新练习会清除 11 月 ${activeDay} 日的答案和成绩，其他日期不受影响。确定重新开始吗？`)) {
      const previous = state;
      state = {answers: {...state.answers}, submittedDays: {...state.submittedDays}};
      dayQuestions(activeDay).forEach(q => delete state.answers[q.id]);
      delete state.submittedDays[activeDay];
      if (save()) location.href = dayURL('practice', activeDay);
      else { state = previous; render(); }
    }
  });
  window.addEventListener('storage', event => { if (event.key === key || event.key === null) { read(); render(); } });
  window.addEventListener('pageshow', event => { if (event.persisted) { read(); render(); } });
  read();
  activeDay = days.includes(requestedDay) ? requestedDay : page === 'solutions' ? reviewDay() : nextDay();
  // Old #day-16 links now open the corresponding independent daily paper.
  if (page !== 'home') {
    const url = new URL(location.href);
    url.searchParams.set('day', activeDay);
    if (/^#day-\d+$/.test(url.hash)) url.hash = '';
    history.replaceState(null, '', url);
  }
  render();
  if (location.hash) requestAnimationFrame(() => document.getElementById(location.hash.slice(1))?.scrollIntoView());
})();
