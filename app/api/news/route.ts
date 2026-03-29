import { NextResponse } from "next/server";

interface NewsItem {
  title: string;
  link: string;
  pubDate: string;
  source: string;
}

let cache: { data: NewsItem[] | null; timestamp: number } = {
  data: null,
  timestamp: 0,
};
const CACHE_TTL = 300_000; // 5 minutes

async function fetchRSS(url: string, source: string): Promise<NewsItem[]> {
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": "Mozilla/5.0" },
    });
    if (!res.ok) return [];
    const xml = await res.text();

    const items: NewsItem[] = [];
    const itemRegex = /<item>([\s\S]*?)<\/item>/g;
    let match;

    while ((match = itemRegex.exec(xml)) !== null && items.length < 6) {
      const itemXml = match[1];
      const title = itemXml.match(/<title>(?:<!\[CDATA\[)?(.*?)(?:\]\]>)?<\/title>/)?.[1] || "";
      const link = itemXml.match(/<link>(?:<!\[CDATA\[)?(.*?)(?:\]\]>)?<\/link>/)?.[1] || "";
      const pubDate = itemXml.match(/<pubDate>(.*?)<\/pubDate>/)?.[1] || "";

      if (title && link) {
        items.push({
          title: title.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&#39;/g, "'").replace(/&quot;/g, '"'),
          link,
          pubDate,
          source,
        });
      }
    }

    return items;
  } catch {
    return [];
  }
}

export async function GET() {
  const now = Date.now();

  if (cache.data && now - cache.timestamp < CACHE_TTL) {
    return NextResponse.json(cache.data);
  }

  // Try multiple RSS sources
  const feeds = await Promise.all([
    fetchRSS(
      "https://feeds.finance.yahoo.com/rss/2.0/headline?s=%5EGSPC&region=US&lang=en-US",
      "Yahoo Finance"
    ),
    fetchRSS(
      "https://www.investing.com/rss/news.rss",
      "Investing.com"
    ),
    fetchRSS(
      "https://feeds.content.dowjones.io/public/rss/mw_topstories",
      "MarketWatch"
    ),
  ]);

  // Combine and take latest 6
  const allNews = feeds
    .flat()
    .sort((a, b) => {
      const dateA = new Date(a.pubDate).getTime() || 0;
      const dateB = new Date(b.pubDate).getTime() || 0;
      return dateB - dateA;
    })
    .slice(0, 6);

  cache = { data: allNews, timestamp: now };

  return NextResponse.json(allNews);
}
