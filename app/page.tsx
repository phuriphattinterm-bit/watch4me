import Image from "next/image";

async function fetchFeed(url: string) {
  const res = await fetch('/api/fetch-feed', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ url }),
  })
  const data = await res.json()
  return data
}

export default function Home() {
  return (
    <div>
      
    </div>
  );
}
