import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { fetchVideos, fetchTrendingVideos, likeVideo } from "../api/videos";

export default function Feed() {
    const [videos, setVideos] = useState([]);
    const [trending, setTrending] = useState([]);
    const [query, setQuery] = useState("");
    const [sort, setSort] = useState("latest");
    const [loading, setLoading] = useState(false);

    async function loadVideos(params) {
        setLoading(true);
        const data = await fetchVideos(params);
        setVideos(data);
        setLoading(false);
    }

    useEffect(() => {
        // initial load
        loadVideos({ q: "", sort: "latest" });
        fetchTrendingVideos().then(setTrending);
    }, []);

    async function handleSearch(e) {
        e.preventDefault();
        await loadVideos({ q: query, sort });
    }

    async function handleSortChange(e) {
        const newSort = e.target.value;
        setSort(newSort);
        await loadVideos({ q: query, sort: newSort });
    }

    async function handleLike(e, id) {
        e.preventDefault(); // so clicking like doesn’t follow the <Link>

        try {
            const updated = await likeVideo(id); // expected: { likes: number }

            setVideos((prev) =>
                prev.map((v) =>
                    v.id === id ? { ...v, likes: updated.likes } : v
                )
            );

            setTrending((prev) =>
                prev.map((v) =>
                    v.id === id ? { ...v, likes: updated.likes } : v
                )
            );
        } catch (err) {
            console.error(err);
            alert("Could not like this video. Please try again.");
        }
    }

    return (
        <div className="max-w-6xl mx-auto mt-4 space-y-8">
            {/* Search + Sort bar */}
            <form
                onSubmit={handleSearch}
                className="flex flex-col md:flex-row md:items-center gap-3 mb-2"
            >
                <input
                    type="text"
                    placeholder="Search videos by title or description..."
                    className="flex-1 rounded-lg bg-slate-900 border border-slate-700 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                />

                <select
                    className="rounded-lg bg-slate-900 border border-slate-700 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                    value={sort}
                    onChange={handleSortChange}
                >
                    <option value="latest">Latest</option>
                    <option value="views">Most viewed</option>
                    <option value="likes">Most liked</option>
                </select>

                <button
                    type="submit"
                    className="rounded-lg bg-purple-600 px-4 py-2 text-sm font-medium hover:bg-purple-500"
                >
                    Search
                </button>
            </form>

            {trending.length > 0 && (
                <section className="mb-12">
                    <h2 className="text-2xl font-semibold mb-3">
                        Trending on InSightHUB
                    </h2>

                    <div className="flex gap-6 overflow-x-auto pb-3">
                        {trending.map((video) => (
                            <Link
                                to={`/video/${video.id}`}
                                key={video.id}
                                className="w-[420px] bg-slate-900 rounded-xl border border-slate-800 p-4 flex-shrink-0 hover:-translate-y-1 hover:shadow-2xl transition"
                            >
                                <div className="aspect-video mb-3 rounded-lg overflow-hidden">
                                    <video
                                        src={
                                            video.publicUrl.startsWith("http")
                                                ? video.publicUrl
                                                : `http://localhost:4000${video.publicUrl}`
                                        }
                                        className="w-full h-full object-cover"
                                        muted
                                    />
                                </div>

                                <h3 className="text-xl font-semibold text-purple-300 mb-1">
                                    {video.title}
                                </h3>

                                <p className="text-sm text-slate-400 line-clamp-2">
                                    {video.description}
                                </p>

                                <div className="flex justify-between items-center mt-3 text-xs text-slate-400">
                                    <span>Views: {video.views ?? 0}</span>
                                    <span>Likes: {video.likes ?? 0}</span>
                                </div>
                            </Link>
                        ))}
                    </div>
                </section>
            )}

            {/* Main feed */}
            <section>
                <h1 className="text-3xl font-bold mb-4">Latest Videos</h1>

                {loading && <p className="text-sm text-slate-400">Loading…</p>}

                {!loading && videos.length === 0 && (
                    <p className="text-sm text-slate-400">No videos found.</p>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {videos.map((video) => (
                        <Link
                            to={`/video/${video.id}`}
                            key={video.id}
                            className="bg-slate-900 rounded-xl border border-slate-800 p-4 hover:-translate-y-1 hover:shadow-2xl transition flex flex-col"
                        >
                            <div className="aspect-video mb-3 rounded-lg overflow-hidden">
                                <video
                                    src={
                                        video.publicUrl.startsWith("http")
                                            ? video.publicUrl
                                            : `http://localhost:4000${video.publicUrl}`
                                    }
                                    className="w-full h-full object-cover"
                                    muted
                                />
                            </div>

                            <h2 className="text-xl font-semibold text-purple-300 mb-1">
                                {video.title}
                            </h2>
                            <p className="text-sm text-slate-400 line-clamp-2 flex-1">
                                {video.description}
                            </p>

                            <div className="flex justify-between items-center mt-3 text-xs text-slate-400">
                                <span>Views: {video.views ?? 0}</span>
                                <button
                                    className="inline-flex items-center gap-1 text-pink-400 hover:text-pink-300"
                                    onClick={(e) => handleLike(e, video.id)}
                                >
                                    ❤️ <span>{video.likes ?? 0}</span>
                                </button>
                            </div>
                        </Link>
                    ))}
                </div>
            </section>
        </div>
    );
}
