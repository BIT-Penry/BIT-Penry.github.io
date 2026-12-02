const cheerio = require('cheerio');

function httpUrl(value, base) {
  try {
    const url = new URL(value, base);
    return /^https?:$/.test(url.protocol) ? url.href : '';
  } catch {
    return '';
  }
}

function excerptText(value) {
  const $ = cheerio.load(value);
  $('script, style, noscript, iframe, svg').remove();
  $('br').replaceWith(' ');
  $('p, div, li, h1, h2, h3, h4, blockquote, pre').append(' ');
  const text = $.root().text().replace(/\*\*([^*]+)\*\*/g, '$1').replace(/\s+/g, ' ').trim();
  const characters = Array.from(text);
  return characters.length > 180 ? characters.slice(0, 180).join('') + '…' : text;
}

function feedDescription(xml) {
  const $ = cheerio.load(xml, { xmlMode: true });
  return excerptText($('channel > description, feed > subtitle').first().text());
}

function parsePageSummary(html, ignoredDescriptions = []) {
  const $ = cheerio.load(html);
  const ignored = new Set(ignoredDescriptions.map(excerptText));
  for (const selector of ['meta[property="og:description"]', 'meta[name="description"]', 'meta[name="twitter:description"]']) {
    const summary = excerptText($(selector).attr('content') || '');
    if (summary && !ignored.has(summary)) return summary;
  }
  // Stay inside article content so menus, comments and site footers do not become excerpts.
  $('script, style, noscript, iframe, svg, nav, aside, header, footer, form, .toc, #toc, .post-intro, .post-meta, .post-copyright, .comments, #comments, #post-comment').remove();
  for (const selector of ['[itemprop="articleBody"]', '.post-content', '.entry-content', '.article-content', '#article-container', '.markdown-body', 'article']) {
    const content = $(selector).first();
    if (!content.length) continue;
    const paragraphs = content.find('p').filter((_, p) => $(p).text().trim()).toArray();
    const summary = excerptText(paragraphs.length ? paragraphs.map(p => $.html(p)).join(' ') : content.html() || '');
    if (summary && !ignored.has(summary)) return summary;
  }
  return '';
}

function parseFeed(xml, friend, feedUrl) {
  const $ = cheerio.load(xml, { xmlMode: true });
  const siteDescription = feedDescription(xml);
  const articles = [];
  $('item, entry').each((_, element) => {
    const item = $(element);
    const title = item.children('title').text().trim();
    const alternate = item.children('link').filter((_, link) => !$(link).attr('rel') || $(link).attr('rel') === 'alternate').first();
    const rawLink = alternate.attr('href') || alternate.text().trim();
    const link = rawLink && httpUrl(rawLink, feedUrl);
    const created = item.children('pubDate, published, date, dc\\:date').first().text() || item.children('updated').text();
    const timestamp = Date.parse(created);
    if (!title || !link || !Number.isFinite(timestamp)) return;
    let summary = '';
    for (const selector of ['description', 'summary', 'content\\:encoded', 'content']) {
      const content = item.children(selector).first();
      summary = excerptText(content.children().length ? content.html() : content.text());
      if (summary === siteDescription) summary = '';
      if (summary) break;
    }
    articles.push({
      title, link, author: friend.name, avatar: friend.avatar || '',
      summary,
      created: new Date(timestamp).toISOString(),
      updated: new Date(timestamp).toISOString(),
      site: friend.link
    });
  });
  return [...new Map(articles.map(article => [article.link, article])).values()]
    .sort((a, b) => b.created.localeCompare(a.created)).slice(0, 12);
}

function mergeArticles(results, previous) {
  const articles = results.flatMap(result => result.articles === null
    ? previous.filter(article => article.site === result.friend.link)
    : result.articles);
  return [...new Map(articles.map(article => [article.link, article])).values()]
    .sort((a, b) => b.created.localeCompare(a.created)).slice(0, 150);
}

module.exports = { httpUrl, parseFeed, mergeArticles, feedDescription, parsePageSummary };
