(() => {
  const root = document.getElementById('friends-circle');
  if (!root || root.dataset.initialized) return;
  root.dataset.initialized = 'true';
  const grid = root.querySelector('#fc-articles');
  const status = root.querySelector('#fc-status');
  const author = root.querySelector('#fc-author');
  const more = root.querySelector('#fc-more');
  const retry = root.querySelector('#fc-retry');
  let articles = [];
  let selectedAuthor = '';
  let visible = 12;
  const dateFormat = new Intl.DateTimeFormat('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit', timeZone: 'Asia/Shanghai' });

  function safeUrl(value) {
    if (typeof value !== 'string' || !value.trim()) return '';
    try {
      const url = new URL(value, location.origin);
      return /^https?:$/.test(url.protocol) ? url.href : '';
    } catch {
      return '';
    }
  }

  function element(tag, className, text) {
    const node = document.createElement(tag);
    node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function selected() {
    return articles.filter(article => !selectedAuthor || (article.site || article.author) === selectedAuthor);
  }

  function avatarImage(url, className) {
    const avatar = element('img', `${className} no-lightbox nolazyload`);
    avatar.src = safeUrl(url) || '/img/friend_404.gif';
    avatar.alt = '';
    avatar.loading = 'lazy';
    avatar.onerror = () => { avatar.onerror = null; avatar.src = '/img/friend_404.gif'; };
    return avatar;
  }

  function renderAuthors() {
    const friends = new Map(articles.map(article => [article.site || article.author, article.author]));
    author.replaceChildren(new Option('全部朋友', ''));
    friends.forEach((name, key) => author.add(new Option(name, key)));
    author.disabled = !articles.length;
  }

  function render() {
    const filtered = selected();
    grid.replaceChildren();
    filtered.slice(0, visible).forEach(article => {
      const card = element('article', 'fc-card');
      const meta = element('div', 'fc-card-meta');
      const avatar = avatarImage(article.avatar, 'fc-avatar');
      meta.append(avatar, element('span', 'fc-author-name', article.author));
      const heading = element('h2', 'fc-card-title');
      const link = element('a', '', article.title);
      link.href = article.link;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.title = article.title;
      heading.append(link);
      const footer = element('div', 'fc-card-footer');
      const date = dateFormat.format(new Date(article.created));
      const time = element('time', 'fc-date');
      const calendar = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      calendar.setAttribute('viewBox', '0 0 24 24');
      calendar.setAttribute('aria-hidden', 'true');
      const calendarLines = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      calendarLines.setAttribute('d', 'M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2ZM7 3v4M17 3v4M3 11h18');
      calendar.append(calendarLines);
      time.append(calendar, element('span', '', date));
      time.setAttribute('aria-label', `发布于 ${date}`);
      time.dateTime = article.created;
      footer.append(meta, time);
      card.append(heading);
      if (typeof article.summary === 'string' && article.summary.trim()) {
        card.append(element('p', 'fc-excerpt', article.summary));
      }
      card.append(footer);
      grid.append(card);
    });
    more.hidden = filtered.length <= visible;
    status.textContent = filtered.length ? '' : '暂时没有文章，可以先去友人帐看看。';
  }

  async function load() {
    retry.hidden = true;
    status.textContent = '正在加载文章…';
    try {
      let data;
      let fallback = false;
      for (const source of [root.dataset.source, root.dataset.fallback]) {
        try {
          const response = await fetch(source, { signal: AbortSignal.timeout(8000), cache: 'no-cache' });
          if (!response.ok) throw new Error('Feed unavailable');
          data = await response.json();
          if (!Array.isArray(data.article_data)) throw new Error('Invalid feed');
          break;
        } catch (error) {
          if (source === root.dataset.fallback) throw error;
          fallback = true;
        }
      }
      if (!root.isConnected) return;
      articles = data.article_data.filter(article => article && typeof article.title === 'string' && article.title.trim() && safeUrl(article.link) && Number.isFinite(Date.parse(article.created)))
        .map(article => ({ ...article, link: safeUrl(article.link) }))
        .sort((a, b) => Date.parse(b.created) - Date.parse(a.created));
      renderAuthors();
      const stats = data.statistical_data || {};
      const updated = Date.parse(stats.last_updated_time);
      const updateInfo = root.querySelector('#fc-updated');
      updateInfo.replaceChildren();
      if (Number.isFinite(updated)) {
        const date = element('time', 'fc-sync-time', dateFormat.format(new Date(updated)));
        date.dateTime = new Date(updated).toISOString();
        const dateLine = element('span', 'fc-sync-date');
        dateLine.append(element('span', 'fc-sync-label', '最近更新'), date);
        updateInfo.append(dateLine);
      } else {
        updateInfo.textContent = '等待首次同步';
      }
      const syncNote = fallback ? '当前为本地快照' : stats.failed_num ? '部分站点暂未同步' : '';
      if (syncNote) updateInfo.append(element('span', 'fc-sync-note', syncNote));
      render();
    } catch {
      if (!root.isConnected) return;
      status.textContent = '暂时没能取到朋友动态，稍后再来看看，或去友人帐直接串门。';
      retry.hidden = false;
    }
  }

  more.addEventListener('click', () => { visible += 12; render(); });
  author.addEventListener('change', () => { selectedAuthor = author.value; visible = 12; render(); });
  retry.addEventListener('click', load);
  load();
})();
