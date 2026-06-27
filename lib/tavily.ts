// Tavily search wrapper for news and press mention tracking. One small fetch
// helper, no SDK. Returns a normalised list and never throws, so a monitoring
// run degrades gracefully when the key is missing or the API is down.

export interface NewsResult {
  title: string;
  url: string;
  content: string;
  published_date?: string;
}

export async function searchNews(query: string, maxResults = 5): Promise<NewsResult[]> {
  const apiKey = process.env.TAVILY_API_KEY;
  if (!apiKey) {
    console.warn('TAVILY_API_KEY not set, skipping news search');
    return [];
  }

  try {
    const res = await fetch('https://api.tavily.com/search', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        api_key: apiKey,
        query,
        topic: 'news',
        search_depth: 'basic',
        max_results: maxResults,
        days: 7,
      }),
    });

    if (!res.ok) {
      console.error('Tavily search failed:', res.status);
      return [];
    }

    const json = (await res.json()) as { results?: NewsResult[] };
    return (json.results ?? []).filter((r) => r.url && r.title);
  } catch (err) {
    console.error('Tavily search threw:', err);
    return [];
  }
}
