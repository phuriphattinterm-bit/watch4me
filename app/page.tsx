"use client";

import { useState } from "react";
import type { FormEvent } from "react";

type FeedItem = {
  title?: string;
  link?: string;
  pubDate?: string;
  content?: string;
};

export default function Home() {
  const [url, setUrl] = useState("");
  const [items, setItems] = useState<FeedItem[]>([]);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [hasTested, setHasTested] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsLoading(true);
    setError("");
    setItems([]);
    setHasTested(false);

    try {
      const response = await fetch("/api/fetch-feed", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });
      const data: { items?: FeedItem[]; error?: string } =
        await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not load this feed.");
      }

      setItems(data.items || []);
      setHasTested(true);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Could not load this feed.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="page-shell">
      <section className="tester">
        <p className="eyebrow">WATCH4ME · TEST TOOL</p>
        <h1>RSS feed tester</h1>
        <p className="intro">
          Paste a feed URL to check that it can be fetched and parsed.
        </p>

        <form className="feed-form" onSubmit={handleSubmit}>
          <label htmlFor="feed-url">Feed URL</label>
          <div className="input-row">
            <input
              id="feed-url"
              type="url"
              placeholder="https://example.com/feed.xml"
              value={url}
              onChange={(event) => setUrl(event.target.value)}
              required
            />
            <button type="submit" disabled={isLoading}>
              {isLoading ? "Testing…" : "Test feed"}
            </button>
          </div>
        </form>

        {isLoading && <p className="status">Fetching feed…</p>}
        {error && <p className="status error">{error}</p>}

        {hasTested && (
          <section className="results" aria-live="polite">
            <h2>
              Found {items.length} {items.length === 1 ? "item" : "items"}
            </h2>
            <ul>
              {items.map((item, index) => (
                <li key={`${item.link || item.title || "item"}-${index}`}>
                  <h3>
                    {item.link ? (
                      <a href={item.link} target="_blank" rel="noreferrer">
                        {item.title || item.link}
                      </a>
                    ) : (
                      item.title || "Untitled item"
                    )}
                  </h3>
                  {item.pubDate && (
                    <p className="date">
                      {new Date(item.pubDate).toLocaleString()}
                    </p>
                  )}
                  {item.content && <p className="content">{item.content}</p>}
                </li>
              ))}
            </ul>
          </section>
        )}

        {!isLoading && !error && !hasTested && (
          <p className="status">Results will appear here.</p>
        )}
      </section>
    </main>
  );
}
