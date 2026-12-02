const fs = require('node:fs/promises');
const path = require('node:path');
const yaml = require('js-yaml');
const { httpUrl, parseFeed, mergeArticles, feedDescription, parsePageSummary } = require('./feed.cjs');

const root = path.resolve(__dirname, '../..');
const input = process.env.FRIENDS_INPUT ? path.resolve(process.env.FRIENDS_INPUT) : path.join(root, 'source/_data/link.yml');
const output = process.env.FRIENDS_OUTPUT ? path.resolve(process.env.FRIENDS_OUTPUT) : path.join(root, 'source/fcircle/all.json');

async function collect(friend) {
  // Explicit feeds are preferred; the fallback covers common Hexo and WordPress sites.
  const candidates = friend.atom
    ? [friend.atom]
    : ['atom.xml', 'rss.xml', 'feed.xml', 'feed/'].map(suffix => new URL(suffix, friend.link.endsWith('/') ? friend.link : friend.link + '/').href);
  for (const candidate of candidates) {
    const url = httpUrl(candidate, friend.link);
    if (!url) continue;
    try {
      const response = await fetch(url, {
        signal: AbortSignal.timeout(6000),
        headers: { 'User-Agent': 'Penry-Friends/1.0 (+https://penry.asia/link/)' }
      });
      if (!response.ok) continue;
      const xml = await response.text();
      const articles = parseFeed(xml, friend, response.url || url);
      if (articles.length) return { friend, articles, description: feedDescription(xml) };
    } catch (error) {
      // A failed site must not erase its previous snapshot or block the blog build.
      if (error.name !== 'TimeoutError') console.warn(`[friends] ${friend.name}: ${error.message}`);
    }
  }
  console.warn(`[friends] ${friend.name}: 本次未取得文章，保留已有记录。`);
  return { friend, articles: null };
}

async function fillSummaries(articles, previous, results) {
  const cached = new Map(previous.map(article => [article.site + '\n' + article.link, article.summary]));
  const descriptions = new Map(results.map(result => [result.friend.link, [result.description || '', result.friend.descr || '']]));
  const pending = [];
  for (const article of articles) {
    if (article.summary) continue;
    article.summary = cached.get(article.site + '\n' + article.link) || '';
    if (!article.summary && new URL(article.link).origin === new URL(article.site).origin) pending.push(article);
  }
  // Bound requests across all friends; fetch only missing excerpts and reuse successful snapshots.
  await Promise.all(Array.from({ length: Math.min(3, pending.length) }, async () => {
    while (pending.length) {
      const article = pending.shift();
      try {
        const response = await fetch(article.link, {
          signal: AbortSignal.timeout(6000),
          redirect: 'error',
          headers: { 'User-Agent': 'Penry-Friends/1.0 (+https://penry.asia/link/)' }
        });
        if (!response.ok || !/text\/html|application\/xhtml\+xml/i.test(response.headers.get('content-type') || '')) continue;
        article.summary = parsePageSummary(await response.text(), [...(descriptions.get(article.site) || []), article.title]);
      } catch (error) {
        console.warn(`[friends] ${article.author}: 文章简介暂未补齐 (${error.name})`);
      }
    }
  }));
}

async function main() {
  const groups = yaml.load(await fs.readFile(input, 'utf8'));
  const friends = [...new Map(groups.flatMap(group => group.link_list || [])
    .filter(friend => httpUrl(friend.link)).map(friend => [friend.link, friend])).values()];
  let previous = { article_data: [], statistical_data: {} };
  try {
    previous = JSON.parse(await fs.readFile(output, 'utf8'));
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
  const results = await Promise.all(friends.map(collect));
  const success = results.filter(result => result.articles !== null).length;
  if (friends.length && !success && process.env.FRIENDS_REQUIRE_SUCCESS === '1') {
    throw new Error('所有站点抓取失败，保留线上快照，等待下次重试。');
  }
  const articles = mergeArticles(results, previous.article_data);
  await fillSummaries(articles, previous.article_data, results);
  const now = new Date().toISOString();
  const data = {
    statistical_data: {
      friends_num: friends.length,
      active_num: new Set(articles.map(article => article.site)).size,
      article_num: articles.length,
      last_updated_time: success ? now : previous.statistical_data.last_updated_time || null,
      last_attempt_time: now,
      failed_num: results.length - success
    },
    article_data: articles
  };
  await fs.mkdir(path.dirname(output), { recursive: true });
  await fs.writeFile(output, JSON.stringify(data, null, 2) + '\n');
  console.log(`[friends] ${success}/${friends.length} 个站点同步成功，共 ${articles.length} 篇文章。`);
}

main().catch(error => {
  console.error('[friends]', error.message);
  process.exitCode = 1;
});
