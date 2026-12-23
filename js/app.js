{
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const calm = window.calm;
  const main = $('#main'), root = document.documentElement;
  const load = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
  const save = (k, v) => { try { localStorage.setItem(k, v); return true; } catch { return false; } };
  // ---------- Язык: tg, ru, en ----------
  const names = { tg: 'ТҶ', ru: 'РУ', en: 'EN' };
  const asked = new URLSearchParams(location.search).get('lang');
  let lang = [asked, load('lang')].find((l) => Object.hasOwn(names, l || '')) || 'ru';
  const dict = { tg: new Map(LANG.map((r) => [r[0], r[1]])), en: new Map(LANG.map((r) => [r[0], r[2]])) };
  const t = (s) => dict[lang]?.get(s) ?? s;
  // Запоминаем русский оригинал, чтобы язык можно было менять сколько угодно раз
  const origin = new WeakMap();
  const swap = (key, now) => {
    if (!origin.has(key)) origin.set(key, now);
    const s = origin.get(key), k = s.trim();
    return s.replace(k, () => t(k.replace(/\s+/g, ' ')));
  };
  const translate = (box) => {
    const walk = document.createTreeWalker(box, NodeFilter.SHOW_TEXT);
    while (walk.nextNode()) { const n = walk.currentNode; if (n.data.trim()) n.data = swap(n, n.data); }
    $$('[aria-label], [placeholder], [alt], meta[name=description]', box).forEach((el) => ['aria-label', 'placeholder', 'alt', 'content'].forEach((a) => {
      const at = el.getAttributeNode(a); if (at && at.value) at.value = swap(at, at.value);
    }));
  };
  const num = (n) => n.toLocaleString(lang === 'en' ? 'en-US' : 'ru-RU').replace(/\s/g, '\u00a0');

  // ---------- Части страниц ----------
  const words = (s) => t(s).split(' ').map((w, i) => `<span class="w"><span style="--i:${i}">${esc(w)}</span></span>`).join(' ');
  const hero = (title, lead, shape, extra = '') =>
    `<section class="hero small" data-shape="${shape}" data-side="top" style="--len:${Math.max(...t(title).split(' ').map((w) => w.length))}"><h1 tabindex="-1">${words(title)}</h1><p class="lead rise">${esc(lead)}</p>${extra}</section>`;
  const icon = (d) => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const arrow = '<svg class="arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  const ends = (n) => { const [d, m, y] = n.to.split('.'), [h, i] = (n.time || '23:59').split(':'); return new Date(y, m - 1, d, h, i); };
  const status = (n) => ends(n) < new Date() ? '<span class="tag">Закрыто</span>' : '<span class="tag open">Открыто</span>';
  const noticeRow = (n) => `<li data-r><a class="row" href="#/notices/${n.id}"><span class="row-main"><small>${esc(n.no)}</small><b>${esc(n.title)}</b></span><span class="row-date">${t('до')} ${n.to}</span>${status(n)}${arrow}</a></li>`;
  const months = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
  const day = (s) => { const [d, m, y] = s.split('.'); return `${+d} ${t(months[m - 1])} ${y}`; };
  const noticeItem = (n) => { const [d, m, y] = n.to.split('.'); return `<li data-r><a class="lot" href="#/notices/${n.id}"><span class="lot-date"><small>до</small><strong>${+d}</strong><span>${months[m - 1]}</span><small>${y}</small></span>
    <span class="lot-main"><b>${esc(n.title)}</b><span>${esc(n.about)}</span><span class="lot-meta">${status(n)}<small>${esc(n.no)}</small></span></span>${arrow}</a></li>`; };
  const newsCard = (n) => `<a class="card-news" data-r href="#/news/${n.id}"><span class="pic"><img src="${n.img}" alt="" loading="lazy"></span><time>${n.date}</time><b>${esc(n.title)}</b></a>`;
  const goals = () => `<ul class="goals">${DATA.goals.map(([n, t]) => `<li data-r><strong data-count="${n}">${num(n)}</strong><span>${esc(t)}</span></li>`).join('')}</ul>`;
  const glass = ([t, d, i]) => `<li class="glass" data-r>${i ? icon(i) : ''}<h3>${esc(t)}</h3><p>${esc(d)}</p></li>`;

  // ---------- Страницы ----------
  const pages = {
    '': () => ['Цифровые основы Таджикистана', `
      <section class="hero" data-shape="building" data-side="hero">
        <h1 tabindex="-1">${words('Цифровые основы Таджикистана')}</h1>
        <p class="lead rise">Создаём системы, с которыми государственные услуги становятся быстрыми, понятными и доступными онлайн.</p>
        <p class="actions rise"><a class="btn" href="#/project">О проекте${arrow}</a><a class="btn ghost" href="#/build">Что создаём</a></p>
      </section>
      <section class="sheet navy" data-shape="spiral">
        <div class="head"><h2 data-r>К декабрю 2030 года</h2><a class="more" href="#/project">Весь проект${arrow}</a></div>
        ${goals()}
      </section>
      <section class="open left-scene" data-shape="network" data-side="left">
        <div><h2 data-r>Шесть систем, которые работают вместе</h2>
        <ul class="glass-list">${DATA.bases.map(glass).join('')}</ul>
        <p data-r><a class="btn" href="#/build">Подробнее${arrow}</a></p></div>
      </section>
      <section class="sheet" data-shape="wave">
        <div class="head"><h2 data-r>Новости</h2><a class="more" href="#/news">Все новости${arrow}</a></div>
        <div class="news-grid">${DATA.news.map(newsCard).join('')}</div>
      </section>
      <section class="open" data-shape="papers">
        <div><h2 data-r>Объявления и закупки</h2>
        <ul class="rows dark">${DATA.notices.slice(0, 4).map(noticeRow).join('')}</ul>
        <p data-r><a class="btn" href="#/notices">Все объявления${arrow}</a></p></div>
      </section>
      <section class="open cta-band" data-shape="bubble">
        <div><h2 data-r>Есть вопрос, жалоба или предложение?</h2>
        <p class="lead" data-r>Напишите нам. Ответ занимает в среднем от 3 до 14 рабочих дней.</p>
        <p data-r><a class="btn" href="#/appeals">Оставить обращение${arrow}</a></p></div>
      </section>`],

    project: () => ['О проекте', hero('О проекте', 'Расширяем доступ к цифровым государственным услугам и помогаем людям освоить цифровые навыки.', 'building') + `
      <section class="sheet">
        <div class="intro"><h2 data-r>46,2 млн долларов</h2><p data-r>Проект финансируют три стороны. Номер проекта во Всемирном банке: P506611.</p></div>
        <ul class="funds">
          ${[['30 млн $', 'Грант Международной ассоциации развития', '65% бюджета'], ['14,8 млн $', 'Целевой фонд Швейцарского агентства (ШАРС)', '32% бюджета'], ['1,4 млн $', 'Правительство Республики Таджикистан', '3% бюджета']].map(([sum, who, part]) => `<li data-r><b>${sum}</b><span>${who}</span><small>${part}</small></li>`).join('')}
        </ul>
      </section>
      <section class="open left-scene" data-shape="network" data-side="left">
        <div><h2 data-r>Два компонента</h2>
          <a class="glass big" data-r href="#/build"><h3>Безопасные цифровые системы и услуги</h3><p>Идентификация, единый портал, обмен данными, облако, кибербезопасность и законы.</p>${arrow}</a>
          <a class="glass big" data-r href="#/build"><h3>Цифровые навыки</h3><p>Обучение, интернет в отдалённых районах и оборудование для школ.</p>${arrow}</a></div>
      </section>
      <section class="sheet">
        <div class="intro"><h2 data-r>Этапы</h2><p data-r>Сейчас выполнено 12% проекта.</p></div>
        <ol class="stages">
          <li class="done" data-r><small>Завершено</small><b>Ноябрь – декабрь 2024</b><h3>Оценка и утверждение</h3><p>Всемирный банк одобрил документ об оценке проекта.</p></li>
          <li class="done" data-r><small>Завершено</small><b>2025</b><h3>Запуск</h3><p>Официальное начало реализации.</p></li>
          <li class="now" data-r aria-current="step"><small>Сейчас</small><b>2026–2028</b><h3>Активная фаза</h3><p>34 мероприятия и среднесрочный обзор.</p></li>
          <li data-r><small>Впереди</small><b>Декабрь 2030</b><h3>Завершение</h3><p>Инклюзивный, безопасный и подключённый Таджикистан.</p></li>
        </ol>
      </section>
      <section class="sheet navy"><h2 data-r>Результаты к концу проекта</h2>${goals()}
        <p data-r>Среди участников обучения: 12 200 женщин и 16 100 молодых людей, включая 500 инженеров-программистов.</p></section>
      <section class="sheet"><h2 data-r>Что это даст</h2><ul class="gains">
        ${[['Гражданам', 'Быстрые онлайн-услуги, цифровое удостоверение, новые навыки и школы с интернетом.'], ['Государству', 'Экономия бюджета, прозрачность, безопасный обмен данными и сильные специалисты.'], ['Партнёрам', 'Надёжная среда для совместных проектов по международным стандартам.']].map(([who, what]) => `<li data-r><h3>${who}</h3><p>${what}</p></li>`).join('')}</ul></section>`],

    build: () => ['Что создаём', hero('Что создаём', 'Шесть государственных систем и программа цифровых навыков для всей страны.', 'network') + `
      <section class="sheet"><div class="split"><h2 data-r>Безопасные системы и услуги</h2>
        <ul class="systems">${DATA.bases.map(([t, d, i]) => `<li data-r>${icon(i)}<h3>${esc(t)}</h3><p>${esc(d)}</p></li>`).join('')}</ul></div></section>
      <section class="sheet navy"><h2 data-r>Цифровые навыки и доступ</h2><ul class="skills">${DATA.skills.map(([t, d]) => `<li data-r><h3>${esc(t)}</h3><p>${esc(d)}</p></li>`).join('')}</ul></section>`],

    news: (id) => {
      if (!id) return ['Новости', hero('Новости', 'Встречи, обучение и ход проекта.', 'wave') + `<section class="sheet"><div class="news-grid page">${DATA.news.map(newsCard).join('')}</div></section>`];
      const n = DATA.news.find((x) => x.id === id);
      return n && [n.title, `<section class="hero small article" data-shape="wave" data-side="top"><p class="rise"><a class="back" href="#/news">${arrow}Все новости</a></p><h1 tabindex="-1">${words(n.title)}</h1><p class="lead rise">${n.date}</p></section>
        <section class="sheet"><article><img data-r src="${n.img}" alt="">${n.text.map((p) => `<p data-r>${esc(p)}</p>`).join('')}${(n.lists || []).map(([h, l]) => `<h2 data-r>${h}</h2>${ticks(l)}`).join('')}</article>
        <div class="head"><h2>Другие новости</h2></div><div class="news-grid page three">${DATA.news.filter((x) => x !== n).map(newsCard).join('')}</div></section>`];
    },

    notices: (id) => {
      const all = DATA.notices;
      if (!id) return ['Объявления', hero('Объявления', 'Тендеры, консультационные услуги и поиск специалистов.', 'papers') + `
        <section class="sheet"><div class="board"><div class="finder"><h2>Найти объявление</h2><label for="q">Поиск по названию или номеру<input id="q" type="search" placeholder="Например, E3950-TJ" autocomplete="off"></label>
        <div class="chips" role="group" aria-label="Кого ищут">${[['', 'Все'], ['person', 'Специалисты'], ['firm', 'Услуги компаний']].map(([k, x], i) => `<button data-kind="${k}" aria-pressed="${!i}"><span>${x}</span><b>${all.filter((n) => !k || n.kind === k).length}</b></button>`).join('')}</div></div>
        <div><ul class="lots" id="rows">${all.map(noticeItem).join('')}</ul><p id="none" role="status"></p></div></div></section>`];
      const at = all.findIndex((x) => String(x.id) === id), n = all[at];
      if (!n) return null;
      const fact = (k, v, big) => v ? `<div${big ? ' class="big-fact"' : ''}><dt>${k}</dt><dd>${v}</dd></div>` : '';
      const part = (title, body) => `<div class="split part"><h2 data-r>${title}</h2><div class="about">${body}</div></div>`;
      const ask = `mailto:info@dt.tj?subject=${encodeURIComponent(n.no)}`;
      const next = [1, 2, 3].map((i) => all[(at + i) % all.length]);
      const button = (c) => n.tor ? `<a class="btn${c}" href="${n.tor}" target="_blank" rel="noopener">Открыть техническое задание${arrow}</a>` : `<a class="btn${c}" href="${ask}">Запросить документы${arrow}</a>`;
      return [n.title, `<section class="hero small article" data-shape="papers" data-side="top"><p class="rise"><a class="back" href="#/notices">${arrow}Все объявления</a></p><h1 tabindex="-1">${words(n.title)}</h1><p class="lead rise">${esc(n.about)}</p><p class="rise act">${button('')}${status(n)}</p></section>
        <section class="sheet navy slim"><dl class="facts" data-r>${fact('Приём заявок до', `${day(n.to)}${n.time ? `, ${n.time}` : ''}`, true)}${fact('Опубликовано', day(n.from))}${fact('Метод закупки', esc(n.method))}${fact('Срок работы', n.term)}${fact('Номер объявления', esc(n.no))}</dl></section>
        <section class="sheet">
          ${part('Требования', `<p class="big-text" data-r>${esc(n.brief)}</p>${n.need ? `<details data-r><summary>Все требования подробно</summary><div>${n.req ? `<h3>${n.kind === 'firm' ? 'Что важно' : 'Что подготовить'}</h3>` : ''}${list(n.need)}${n.note ? `<p>${esc(n.note)}</p>` : ''}${n.req ? `<h3>${n.kind === 'firm' ? 'Требования к компаниям' : 'Требования к кандидатам'}</h3>${list(n.req)}` : ''}</div></details>` : ''}`)}
          <div class="tor" data-r><div><h2>${n.tor ? 'Техническое задание' : 'Документы тендера'}</h2><p>${n.tor ? 'Полное описание работы и условий. Откроется на сайте Google.' : 'Документы на английском языке. Их высылают по письменному запросу на info@dt.tj.'}</p></div>${button(' solid')}</div>
          ${part(n.how ? 'Как подать заявку' : 'Что приложить к заявке', ticks(n.how || DATA.apply[n.kind]) + (n.how ? '' : `<details data-r><summary>Правила отбора</summary><div>${DATA.rules[n.kind].map((x) => `<p>${esc(x)}</p>`).join('')}</div></details>`))}
          ${part('Куда обращаться', `<dl class="where" data-r>${fact('Адрес для заявок', n.place || 'Душанбе, улица Шохтемур, 59')}${fact('Почта для вопросов', '<a href="mailto:info@dt.tj">info@dt.tj</a>')}${fact('Номер проекта', 'P506611')}</dl>`)}</section>
        <section class="sheet others"><h2 data-r>Другие объявления</h2><ul class="lots">${next.map(noticeItem).join('')}</ul></section>`];
    },

    structure: () => ['Структура', hero('Структура', 'Кто отвечает за проект «Цифровые основы Таджикистана».', 'tree') + `
      <section class="sheet"><h2 data-r>Руководство и отделы</h2><div class="org"><p class="boss" data-r>Директор</p><ul>${['Заместитель директора', 'Отдел ИКТ', 'Отдел закупок', 'Бухгалтерия'].map((t) => `<li data-r>${t}</li>`).join('')}</ul></div></section>`],

    faq: () => ['Частые вопросы', hero('Частые вопросы', 'Коротко о проекте, тендерах и обращениях.', 'question') + `
      <section class="sheet"><div class="faq">${DATA.faq.map(([q, a], i) => `<div class="qa" data-r><h2><button aria-expanded="${!i}" aria-controls="a${i}">${esc(q)}<i></i></button></h2><div class="ans" id="a${i}"${i ? ' inert' : ''}><p>${esc(a)}</p></div></div>`).join('')}</div></section>`],

    appeals: () => ['Обращения', `<section class="hero small desk" data-shape="bubble" data-side="top">
        <div><h1 tabindex="-1">${words('Обращения')}</h1><p class="lead rise">Отправьте жалобу, вопрос или предложение и следите за статусом по номеру.</p></div>
        <form id="send" class="rise"><h2>Новое обращение</h2>
          <p class="demo">Пробный режим: обращение сохраняется только в этом браузере и в Центр пока не отправляется.</p>
          <fieldset class="kinds"><legend>Тип обращения</legend>${['Вопрос', 'Жалоба', 'Предложение'].map((k, i) => `<label><input type="radio" name="kind" value="${k}"${i ? '' : ' checked'}><span>${k}</span></label>`).join('')}</fieldset>
          <label for="f-text">Сообщение<textarea id="f-text" rows="5" required minlength="10" maxlength="3000"></textarea></label>
          <label for="f-contact">Телефон или почта для ответа, если нужен<input id="f-contact" maxlength="120"></label>
          <button class="btn solid">Сохранить обращение</button><p id="sent" class="result" role="status"></p>
          <p class="fine"><a href="#/privacy">Политика конфиденциальности</a></p></form></section>
      <section class="sheet"><div class="split"><div class="about"><h2 data-r>Проверить статус</h2><p data-r>Введите номер, который появился после сохранения. Ответ занимает в среднем от 3 до 14 рабочих дней.</p></div>
        <form id="check" data-r>
          <label for="f-no">Номер обращения<input id="f-no" required placeholder="TDF-123456" autocomplete="off"></label>
          <button class="btn solid">Проверить</button><p id="found" class="result" role="status"></p></form></div></section>`],

    contacts: () => ['Контакты', hero('Контакты', 'Приходите, звоните или пишите.', 'pin') + `
      <section class="sheet"><div class="reach"><ul class="contacts">${[
        ['Телефон', '<a href="tel:+992372234005">+992 (37) 223-40-05</a>', '<path d="M6 3h4l2 5-2.500 1.500a11 11 0 0 0 5 5L16 12l5 2v4a3 3 0 0 1-3 3C10 21 3 14 3 6a3 3 0 0 1 3-3z"/>'],
        ['Почта', '<a href="mailto:info@dt.tj">info@dt.tj</a>', '<rect x="3" y="5" width="18" height="14"/><path d="m3 7 9 6 9-6"/>'],
        ['Адрес', '<b>Душанбе, улица Шохтемур, 59</b>', '<path d="M12 21c5-5 7-8.500 7-11a7 7 0 0 0-14 0c0 2.500 2 6 7 11z"/><circle cx="12" cy="10" r="2.500"/>'],
        ['Время работы', '<b>Понедельник – пятница, 08:00–17:00</b>', '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'],
      ].map(([name, value, i]) => `<li data-r>${icon(i)}<small>${name}</small>${value}</li>`).join('')}</ul>
        <div class="panel" data-r><h2>Есть вопрос, жалоба или предложение?</h2><p>Напишите нам. Ответ занимает в среднем от 3 до 14 рабочих дней.</p><a class="btn" href="#/appeals">Оставить обращение${arrow}</a></div></div></section>`],

    symbols: (id) => {
      const { colors, files } = DATA.symbols, all = ['flag', 'emblem', 'anthem'], one = DATA.symbols[id];
      const wave = `<svg class="note" viewBox="0 0 132 100" aria-hidden="true">${[28, 52, 84, 60, 100, 72, 44, 64, 24].map((h, i) => `<rect x="${i * 15}" y="${(100 - h) / 2}" width="7" height="${h}" style="--i:${i}"/>`).join('')}</svg>`;
      const cards = (keys) => `<ul class="picks">${keys.map((k) => { const x = DATA.symbols[k]; return `<li data-r><a href="#/symbols/${k}"><span class="pick">${x.img ? `<img src="${x.img}" alt="">` : wave}</span><b>${x.title}</b><small>${x.short}</small><em>Подробнее${arrow}</em></a></li>`; }).join('')}</ul>`;
      if (!id) return ['Государственные символы', hero('Государственные символы', 'Флаг, герб и гимн Республики Таджикистан.', 'globe') + `<section class="sheet">${cards(all)}</section>`];
      if (!all.includes(id)) return null;
      const body = one.img ? `<div class="two symbol"><p class="mark" data-r><img src="${one.img}" alt="${one.alt}"></p><div class="about"><h2 data-r>Описание</h2>${one.text.map((p) => `<p data-r>${esc(p)}</p>`).join('')}</div></div>
          <div class="split kit"><h2 data-r>Цвета и файлы</h2><div><ul class="colors" data-r>${one.use.map((k) => `<li><i style="background:${colors[k][1]}"></i><span>${colors[k][0]}</span><small>${colors[k][1]}</small></li>`).join('')}</ul>
          <p class="files" data-r><span>Скачать</span>${['JPG', 'PNG', 'CDR'].map((x) => `<a href="${files}${one.file}.${x.toLowerCase()}" target="_blank" rel="noopener">${x}</a>`).join('')}</p></div></div>
          <div class="split kit"><h2 data-r>${one.rulesTitle}</h2>${ticks(one.rules)}</div>`
        : lang === 'tg' && ANTHEM_TG.trim() ? `<div class="lyrics" lang="tg" data-r><h2>Матни суруд</h2><p>${esc(ANTHEM_TG.trim()).split(/\r?\n/).join('<br>')}</p></div>` : '';
      return [one.title, hero(one.title, one.short, id === 'anthem' ? 'wave' : 'globe', `<p class="rise"><a class="back" href="#/symbols">${arrow}Все символы</a></p>`) + `
        ${body && `<section class="sheet">${body}</section>`}
        <section class="sheet others"><h2 data-r>Другие символы</h2>${cards(all.filter((k) => k !== id))}</section>`];
    },

    privacy: () => ['Политика конфиденциальности', hero('Политика конфиденциальности', 'Какие данные получает Центр и как он с ними обращается.', 'papers') + `
      <section class="sheet"><p class="demo" data-r>Пробный режим: обращения пока сохраняются только в вашем браузере. Правила о данных в Центре начнут действовать, когда заработает отправка.</p>
        <div class="policy">${DATA.privacy.map(([h, list]) => `<div data-r><h2>${h}</h2><div>${list.map((p) => `<p>${esc(p)}</p>`).join('')}</div></div>`).join('')}</div>
        <p class="ask-us" data-r>Вопросы о данных: <a href="mailto:info@dt.tj">info@dt.tj</a></p></section>`],
  };
  const list = (l) => `<ul class="ticks">${l.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;
  const ticks = (l) => `<ul class="ticks">${l.map((x) => `<li data-r>${esc(x)}</li>`).join('')}</ul>`;
  const missing = () => ['Страница не найдена', hero('Страница не найдена', 'Возможно, адрес изменился.', 'question', `<p class="actions rise"><a class="btn" href="#/">На главную${arrow}</a></p>`)];

  // ---------- Появление при прокрутке ----------
  const count = (el) => {
    const n = Number(el.dataset.count), start = performance.now();
    const step = (now) => {
      const k = Math.min(1, (now - start) / 1500);
      el.textContent = num(Math.round(n * (1 - (1 - k) ** 4)));
      if (k < 1 && el.isConnected) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const reveal = new IntersectionObserver((list) => {
    let i = 0;
    list.forEach((e) => {
      if (!e.isIntersecting) return;
      reveal.unobserve(e.target);
      e.target.style.setProperty('--d', `${Math.min(i++, 6) * 80}ms`);
      e.target.classList.add('in');
      const c = $('[data-count]', e.target);
      if (c && !calm.matches) count(c);
    });
  }, { rootMargin: '0px 0px -8% 0px' });
  // Раздел в середине экрана выбирает фигуру из частиц
  const stage = new IntersectionObserver((list) => {
    list.forEach((e) => { if (e.isIntersecting) Scene.to(e.target.dataset.shape, e.target.dataset.side || 'right'); });
  }, { rootMargin: '-50% 0px -50% 0px' });

  // ---------- Поведение страниц ----------
  const wire = () => {
    $$('.glass').forEach((el) => el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--x', `${e.clientX - r.left}px`); el.style.setProperty('--y', `${e.clientY - r.top}px`);
    }));
    $$('.qa button').forEach((b) => b.addEventListener('click', () => {
      const open = b.getAttribute('aria-expanded') !== 'true';
      b.setAttribute('aria-expanded', open); $(`#${b.getAttribute('aria-controls')}`).inert = !open;
    }));
    const q = $('#q');
    if (q) {
      let kind = '';
      const show = () => {
        const s = q.value.trim().toLowerCase();
        const list = DATA.notices.filter((n) => (!kind || n.kind === kind) && `${n.no} ${t(n.title)}`.toLowerCase().includes(s));
        $('#rows').innerHTML = list.map(noticeItem).join(''); translate($('#rows'));
        $$('#rows [data-r]').forEach((el, i) => { el.style.setProperty('--d', `${i * 50}ms`); requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('in'))); });
        $('#none').textContent = list.length ? '' : t('Ничего не найдено. Измените запрос или выберите «Все».');
      };
      q.addEventListener('input', show);
      $$('.chips button').forEach((b) => b.addEventListener('click', () => {
        kind = b.dataset.kind; $$('.chips button').forEach((x) => x.setAttribute('aria-pressed', x === b)); show();
      }));
    }
    const send = $('#send');
    if (send) {
      const all = () => { try { return JSON.parse(load('appeals')) || {}; } catch { return {}; } };
      send.addEventListener('submit', (e) => {
        e.preventDefault();
        const list = all(); let no;
        do no = `TDF-${100000 + Math.floor(Math.random() * 900000)}`; while (list[no]);
        list[no] = { type: $('[name=kind]:checked').value, text: $('#f-text').value, contact: $('#f-contact').value, date: new Date().toLocaleDateString('ru-RU') };
        if (!save('appeals', JSON.stringify(list))) { $('#sent').textContent = t('Браузер не разрешил сохранить обращение. Проверьте, не включён ли частный режим.'); return; }
        send.reset(); $('#sent').textContent = `${t('Сохранено. Номер обращения:')} ${no}`; $('#f-no').value = no;
      });
      $('#check').addEventListener('submit', (e) => {
        e.preventDefault();
        const a = all()[$('#f-no').value.trim().toUpperCase()];
        $('#found').textContent = a ? `${t(a.type)}, ${a.date}. ${t('Статус: сохранено, пробный режим.')}` : t('Обращение с таким номером не найдено в этом браузере.');
      });
    }
  };

  // ---------- Переходы ----------
  const wipe = $('#wipe'), scrolls = {};
  let here = null, busy = false, clicked = false;
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const route = () => location.hash.replace(/^#\/?/, '');
  const view = () => {
    const [name, id] = route().split('/');
    return (Object.hasOwn(pages, name) && pages[name](id)) || missing();
  };
  const render = (first) => {
    const [name, html] = view(), title = t(name);
    here = route();
    root.style.setProperty('--turn', Math.max(0, Object.keys(pages).indexOf(here.split('/')[0])) * 35);
    reveal.disconnect(); stage.disconnect();
    main.innerHTML = html; translate(main);
    document.title = here ? `${title} | ${t('Цифровые основы Таджикистана')}` : title;
    $$('#nav a').forEach((a) => {
      const on = here.split('/')[0] === a.getAttribute('href').slice(2);
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    wire();
    scrollTo({ top: clicked ? 0 : scrolls[here] || 0, behavior: 'instant' });
    clicked = false;
    const s = $('[data-shape]');
    if (scrollY < 50) Scene.to(s.dataset.shape, s.dataset.side);
    $$('[data-r]').forEach((el) => reveal.observe(el));
    $$('[data-shape]').forEach((el) => stage.observe(el));
    if (!first) { $('h1').focus({ preventScroll: true }); $('#live').textContent = title; }
  };
  const go = () => {
    setMenu(false);
    if (!busy && route() !== here) turn(render);
  };
  const turn = async (change) => {
    if (calm.matches) { change(); return; }
    busy = true;
    $('b', wipe).textContent = t(view()[0]);
    wipe.className = 'wipe cover';
    await wait(720);
    change();
    main.classList.add('hold');
    await wait(120);
    wipe.className = 'wipe leave';
    main.classList.remove('hold');
    await wait(700);
    wipe.className = 'wipe';
    busy = false;
    if (route() !== here) go();
  };
  history.scrollRestoration = 'manual';
  addEventListener('hashchange', go);
  const lift = () => document.documentElement.classList.toggle('scrolled', scrollY > 24);
  addEventListener('scroll', lift, { passive: true }); lift();
  addEventListener('scroll', () => { if (!busy && here !== null) scrolls[here] = scrollY; }, { passive: true });
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#/"]');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (a.getAttribute('href').slice(2) === here) { e.preventDefault(); setMenu(false); scrollTo({ top: 0, behavior: calm.matches ? 'instant' : 'smooth' }); } else clicked = true;
  });

  // ---------- Меню и доступность ----------
  const menu = $('#menu-btn');
  function setMenu(open) {
    document.body.classList.toggle('menu-open', open);
    menu.setAttribute('aria-expanded', open); $('span', menu).textContent = t(open ? 'Закрыть' : 'Меню');
  }
  menu.addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')));
  addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });
  $('#skip').addEventListener('click', () => main.focus());
  const sizes = ['100%', '112.5%', '125%'];
  let size = Number(load('size')) || 0;
  const setSize = () => { root.style.fontSize = sizes[size]; $('#size-btn').setAttribute('aria-label', t(size === 2 ? 'Вернуть обычный размер текста' : 'Увеличить размер текста')); };
  $('#size-btn').addEventListener('click', () => { size = (size + 1) % 3; save('size', size); setSize(); });
  const setContrast = (on) => { root.classList.toggle('contrast', on); $('#contrast-btn').setAttribute('aria-pressed', on); };
  $('#contrast-btn').addEventListener('click', () => { const on = !root.classList.contains('contrast'); save('contrast', on ? 1 : 0); setContrast(on); });
  setContrast(load('contrast') === '1');

  // ---------- Переключатель языка ----------
  const langBox = $('#lang'), langBtn = $('#lang-btn');
  const openLang = (on) => { langBox.classList.toggle('shown', on); langBtn.setAttribute('aria-expanded', on); };
  const speak = () => {
    root.lang = lang;
    translate(document.head); ['#skip', '.top', '.foot'].forEach((s) => translate($(s)));
    $('span', langBtn).textContent = names[lang];
    $$('#lang-list button').forEach((b) => b.setAttribute('aria-pressed', b.lang === lang));
    setSize(); setMenu(false);
  };
  langBtn.addEventListener('click', () => openLang(!langBox.classList.contains('shown')));
  document.addEventListener('click', (e) => { if (!langBox.contains(e.target)) openLang(false); });
  langBox.addEventListener('focusout', (e) => { if (e.relatedTarget && !langBox.contains(e.relatedTarget)) openLang(false); });
  langBox.addEventListener('keydown', (e) => { if (e.key === 'Escape') { openLang(false); langBtn.focus(); } });
  $('#lang-list').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b || busy) return;
    openLang(false); langBtn.focus({ preventScroll: true });
    if (b.lang === lang) return;
    lang = b.lang; save('lang', lang);
    if (asked) { const u = new URL(location.href); u.searchParams.set('lang', lang); history.replaceState(null, '', u); }
    turn(() => {
      // Введённый текст не должен пропасть при смене языка
      const typed = $$('input, select, textarea', main).map((el) => [el.id, el.value]);
      speak(); render(true);
      typed.forEach(([id, v]) => { const el = $(`#${id}`); if (el) { el.value = v; el.dispatchEvent(new Event('input')); } });
    });
  });
  speak();

  root.classList.add('js');
  render(true);
}
