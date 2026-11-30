import { useEffect, useRef, useState } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";
import { reelApi } from "../api/services";
import { Empty, Loader } from "../components/ui/Loader";

const TOPICS = ["funny", "music", "sports", "food", "travel"];

function ShortItem({ item }) {
  const ref = useRef(null);
  const [active, setActive] = useState(false);

  // load the player only while this item is on screen
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => setActive(entry.isIntersecting),
      { threshold: 0.7 },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  const src =
    "https://www.youtube.com/embed/" +
    item.videoId +
    "?autoplay=1&mute=1&loop=1&playlist=" +
    item.videoId +
    "&playsinline=1&rel=0";

  return (
    <div
      ref={ref}
      className="flex h-full snap-start flex-col items-center bg-black"
    >
      <div className="min-h-0 w-full max-w-[420px] flex-1">
        {active ? (
          <iframe
            title={item.title}
            src={src}
            allow="autoplay; encrypted-media; picture-in-picture"
            allowFullScreen
            className="h-full w-full border-0"
          />
        ) : (
          <img
            src={item.thumbnail}
            alt={item.title}
            className="h-full w-full object-cover"
          />
        )}
      </div>

      <div className="w-full max-w-[420px] p-3 text-white">
        <b className="block text-sm">{item.channel}</b>
        <p className="line-clamp-2 text-xs opacity-80">{item.title}</p>
      </div>
    </div>
  );
}

export default function ShortsPage() {
  const [topic, setTopic] = useState("funny");
  const bottomRef = useRef(null);

  const { data, isLoading, error, fetchNextPage, hasNextPage } =
    useInfiniteQuery({
      queryKey: ["ytShorts", topic],
      queryFn: ({ pageParam }) => reelApi.shorts(topic, pageParam),
      initialPageParam: "",
      getNextPageParam: (last) => last.nextPageToken || undefined,
    });

  const items = data?.pages.flatMap((p) => p.list) || [];

  // load the next page near the end
  useEffect(() => {
    const el = bottomRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && hasNextPage) fetchNextPage();
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [hasNextPage, fetchNextPage, items.length]);

  return (
    <div>
      <div className="flex gap-2 overflow-x-auto pb-2">
        {TOPICS.map((t) => (
          <button
            key={t}
            onClick={() => setTopic(t)}
            className={
              "rounded-full px-4 py-1 text-sm font-bold " +
              (t === topic ? "bg-purple-600 text-white" : "bg-white")
            }
          >
            {t}
          </button>
        ))}
      </div>

      {isLoading && <Loader />}
      {error && <p className="p-4 text-sm text-red-600">{error.message}</p>}
      {!isLoading && !error && items.length === 0 && (
        <Empty title="No videos found" text="Try another topic." />
      )}

      <div className="h-[calc(100vh-9rem)] snap-y snap-mandatory overflow-y-scroll">
        {items.map((item, i) => (
          <div key={item.videoId + i} className="h-full">
            <ShortItem item={item} />
          </div>
        ))}
        <div ref={bottomRef} className="h-1" />
      </div>
    </div>
  );
}
