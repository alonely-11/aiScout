import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { getTrends, getUserTweets, searchTwitter } from '../services/twitter.js';

const tweet = {
  id: '42', text: 'Research', likeCount: 100, retweetCount: 30, viewCount: 5000,
  author: { userName: 'lab', followers: 1000 }
};
const request = vi.fn<typeof fetch>();

beforeEach(() => {
  vi.stubEnv('BLIPBIRD_API_KEY', 'new');
  vi.stubEnv('TWITTER_API_KEY', 'old');
  vi.stubGlobal('fetch', request.mockReset());
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

it('keeps search pagination, trends and nested timelines on one host', async () => {
  request
    .mockResolvedValueOnce(Response.json({ tweets: [tweet], has_next_page: true, next_cursor: 'c+' }))
    .mockResolvedValueOnce(Response.json({ tweets: [tweet] }))
    .mockResolvedValueOnce(Response.json({ tweets: [{ ...tweet, id: '43' }] }))
    .mockResolvedValueOnce(Response.json({ trends: [{ name: 'AI' }] }))
    .mockResolvedValueOnce(Response.json({ data: { tweets: [tweet], pin_tweet: tweet } }));
  expect((await searchTwitter('AI')).map(t => t.sourceId)).toEqual(['42', '43']);
  expect(await getTrends()).toEqual([{ name: 'AI' }]);
  expect(await getUserTweets('lab')).toMatchObject([{ sourceId: '42' }]);
  expect(request).toHaveBeenCalledTimes(5);
  const urls = request.mock.calls.map(([input, init]) => {
    const url = new URL(String(input));
    expect(url.origin).toBe('https://api.blipbird.com');
    expect(init?.headers).toMatchObject({ 'X-API-Key': 'new' });
    expect(init?.redirect).toBe('error');
    return url;
  });
  expect(urls[2].searchParams.get('cursor')).toBe('c+');
  expect(urls[3].searchParams.get('woeid')).toBe('1');
  expect(urls[4].searchParams.get('userName')).toBe('lab');
});

it('preserves legacy selection and no-key skips', async () => {
  vi.stubEnv('BLIPBIRD_API_KEY', '');
  request.mockResolvedValueOnce(Response.json({ tweets: [tweet] }));
  expect(await getUserTweets('lab')).toHaveLength(1);
  expect(String(request.mock.calls[0][0])).toMatch(/^https:\/\/api\.twitterapi\.io\//);
  vi.stubEnv('TWITTER_API_KEY', '');
  expect(await getTrends()).toEqual([]);
  expect(request).toHaveBeenCalledTimes(1);
});

it('ignores failed envelopes without trying another provider', async () => {
  request.mockResolvedValueOnce(Response.json({ status: 'error', tweets: [tweet] }));
  expect(await getUserTweets('lab')).toEqual([]);
  expect(request).toHaveBeenCalledTimes(1);
});
