import { NextResponse } from 'next/server';
import Parser from 'rss-parser';

const parser = new Parser();

export async function POST(request: Request) {
    try {
        const { url } = await request.json(); 
        if (!url) {
            return NextResponse.json({ error: 'URL is required' }, { status: 400 });
        }

        const feed = await parser.parseURL(url);
        const items = feed.items.map(item => ({
            title: item.title,
            link: item.link,
            pubDate: item.pubDate,
            content: item.content,
        }))

        return NextResponse.json({ items });
    }
    catch (error) {
        return NextResponse.json({ error: 'Failed to fetch or parse the RSS feed' }, { status: 500});
    }
}