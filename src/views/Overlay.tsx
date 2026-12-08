import { useEffect, useState } from "react";
import { pollOverlay } from "../lib/streamerClient";
import type { StreamPublic } from "../lib/streamer";
import { Presentation } from "../components/streamer/Presentation";

export default function Overlay() {
  const [published, setPublished] = useState<StreamPublic | null>(null);
  useEffect(() => {
    const token = /^\/overlay\/([a-f0-9]{64})\/?$/.exec(location.pathname)?.[1];
    if (!token) return;
    return pollOverlay(`/api/streamer/public/${token}`, setPublished);
  }, []);
  return <div className="fixed inset-0 bg-transparent">{published?.visible && published.snapshot && <Presentation snapshot={published.snapshot} />}</div>;
}
