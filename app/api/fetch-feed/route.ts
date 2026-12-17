import { NextResponse } from 'next/server';
import Parser from 'rss-parser';

const parser = new Parser();

async function resolveRssUrl(inputUrl: string): Promise<string> {
    const trimmedUrl = inputUrl.trim();

    if (trimmedUrl.includes('feeds/videos.xml')) {
        return trimmedUrl;
    }

    if (trimmedUrl.includes('youtube.com')) {
        const directMatch = trimmedUrl.match(/channel\/(UC[\w-]{22})/);
        if (directMatch) {
            return `https://www.youtube.com/feeds/videos.xml?channel_id=${directMatch[1]}`;
        }

        const res = await fetch(trimmedUrl, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/58.0.3029.110 Safari/537.3'
            }
        });

        const html = await res.text();

        const rssMatch = html.match(/https:\/\/www\.youtube\.com\/feeds\/videos\.xml\?channel_id=(UC[\w-]{22})/);
        if (rssMatch) {
            return rssMatch[0];
        }

        const idMatch = html.match(/"externalId":"(UC[\w-]{22})"/);
        if (idMatch) {
            return `https://www.youtube.com/feeds/videos.xml?channel_id=${idMatch[1]}`;
        }

        throw new Error('Could not find YouTube Channel ID from that link.');
    }

    return trimmedUrl;
}

export async function POST(request: Request) {
    try {
        const { url } = await request.json();
        if (!url) {
            return NextResponse.json({ error: 'URL is required' }, { status: 400 });
        }

        const resolvedUrl = await resolveRssUrl(url);
        const feed = await parser.parseURL(resolvedUrl);
        const items = feed.items.map(item => ({
            title: item.title,
            link: item.link,
            pubDate: item.pubDate,
            content: item.content,
        }))

        return NextResponse.json({ items });
    }
    catch (error) {
        return NextResponse.json({ error: 'Failed to fetch or parse the RSS feed' }, { status: 500 });
    }
}