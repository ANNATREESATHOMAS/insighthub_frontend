// frontend/InSightHUB/src/pages/VideoDetail.jsx
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

/* const API_BASE =
    "https://insighthub-api-exgwaedah0hghneu.uksouth-01.azurewebsites.net/api";
 */
const API_BASE =
    import.meta.env.VITE_API_BASE_URL || "http://localhost:4000/api";

function CommentsSection({ videoId, currentUser }) {
    const [comments, setComments] = useState([]);
    const [text, setText] = useState("");
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    async function loadComments() {
        try {
            setLoading(true);
            const res = await fetch(`${API_BASE}/videos/${videoId}/comments`);
            if (!res.ok) throw new Error("Failed to load comments");
            const data = await res.json();
            setComments(data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadComments();
    }, [videoId]);

    async function handleSubmit(e) {
        e.preventDefault();
        if (!text.trim()) return;

        // If logged in, use their name; otherwise "Guest"
        const authorName = currentUser?.name?.trim() || "Guest";

        try {
            setSubmitting(true);
            const res = await fetch(`${API_BASE}/videos/${videoId}/comments`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ author: authorName, text }),
            });

            if (!res.ok) throw new Error("Failed to post comment");

            const newComment = await res.json();
            setComments((prev) => [newComment, ...prev]);
            setText("");
        } catch (err) {
            console.error(err);
            alert("Could not post comment, please try again.");
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <div className="mt-8">
            <h2 className="text-xl font-semibold text-slate-100 mb-4">Comments</h2>

            <form onSubmit={handleSubmit} className="space-y-3 mb-6">
                <div className="flex gap-3">
                    {currentUser ? (
                        <p className="text-slate-300 text-sm">
                            Commenting as <strong>{currentUser.name}</strong>
                        </p>
                    ) : (
                        <p className="text-slate-400 text-sm">
                            Commenting as <strong>Guest</strong>.{" "}
                            <span className="opacity-80">
                                Login to comment with your name.
                            </span>
                        </p>
                    )}
                </div>

                <div>
                    <textarea
                        placeholder="Add a comment..."
                        className="w-full rounded-lg bg-slate-900 border border-slate-700 px-3 py-2 text-sm min-h-[80px]"
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                    />
                </div>
                <button
                    type="submit"
                    disabled={submitting || !text.trim()}
                    className="rounded-lg bg-purple-600 px-4 py-2 text-sm font-medium hover:bg-purple-500 disabled:opacity-60"
                >
                    {submitting ? "Posting..." : "Post Comment"}
                </button>
            </form>

            {loading ? (
                <p className="text-sm text-slate-400">Loading comments…</p>
            ) : comments.length === 0 ? (
                <p className="text-sm text-slate-500">
                    No comments yet. Be the first!
                </p>
            ) : (
                <ul className="space-y-4">
                    {comments.map((c) => (
                        <li key={c.id} className="flex gap-3">
                            <div className="h-8 w-8 rounded-full bg-purple-600 flex items-center justify-center text-xs font-bold text-white">
                                {c.author?.[0]?.toUpperCase() || "A"}
                            </div>
                            <div>
                                <div className="flex items-baseline gap-2">
                                    <span className="text-sm font-semibold text-slate-100">
                                        {c.author || "Anonymous"}
                                    </span>
                                    <span className="text-xs text-slate-500">
                                        {new Date(c.createdAt).toLocaleString()}
                                    </span>
                                </div>
                                <p className="text-sm text-slate-200">{c.text}</p>
                            </div>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}

export default function VideoDetail({ currentUser }) {
    const { id } = useParams();
    const [video, setVideo] = useState(null);
    const [loading, setLoading] = useState(true);
    const [liking, setLiking] = useState(false);

    useEffect(() => {
        async function fetchVideo() {
            try {
                setLoading(true);
                const res = await fetch(`${API_BASE}/videos/${id}`);
                if (!res.ok) throw new Error("Failed to load video");
                const data = await res.json();
                setVideo(data);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        }

        fetchVideo();
    }, [id]);

    async function handleLike() {
        if (!video) return;
        try {
            setLiking(true);
            const res = await fetch(`${API_BASE}/videos/${video.id}/like`, {
                method: "POST",
            });
            if (!res.ok) throw new Error("Failed to like video");
            const data = await res.json();
            setVideo((prev) => ({ ...prev, likes: data.likes }));
        } catch (err) {
            console.error(err);
            alert("Could not like this video, please try again.");
        } finally {
            setLiking(false);
        }
    }

    if (loading) {
        return (
            <div className="max-w-5xl mx-auto mt-10 text-slate-200">Loading…</div>
        );
    }

    if (!video) {
        return (
            <div className="max-w-5xl mx-auto mt-10 text-slate-200">
                Video not found.
            </div>
        );
    }

    // Handle both local `/uploads/...` and full Azure URLs
    const src = video.publicUrl.startsWith("http")
        ? video.publicUrl
        : `http://localhost:4000${video.publicUrl}`;

    return (
        <div className="max-w-5xl mx-auto px-4 py-10">
            <h1 className="text-3xl font-bold text-slate-50 mb-4">
                {video.title}
            </h1>

            <video
                className="w-full rounded-2xl overflow-hidden mb-4 bg-black"
                controls
                src={src}
            />

            <div className="flex flex-wrap items-center gap-4 mb-4">
                <button
                    onClick={handleLike}
                    disabled={liking}
                    className="inline-flex items-center gap-2 rounded-full bg-purple-600 px-4 py-1.5 text-sm font-medium hover:bg-purple-500 disabled:opacity-60"
                >
                    ❤️ Like
                    <span className="text-xs bg-black/20 rounded-full px-2 py-0.5">
                        {video.likes ?? 0}
                    </span>
                </button>
                <span className="text-sm text-slate-400">
                    Views: {video.views ?? 0}
                </span>
                {video.sentiment && (
                    <span className="text-xs px-3 py-1 rounded-full bg-slate-800 border border-slate-600 text-slate-200">
                        Mood: {video.sentiment}
                    </span>
                )}
            </div>

            {video.description && (
                <p className="text-slate-200 mb-4 whitespace-pre-line">
                    {video.description}
                </p>
            )}

            {Array.isArray(video.tags) && video.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-4">
                    {video.tags.map((tag) => (
                        <span
                            key={tag}
                            className="text-xs px-3 py-1 rounded-full bg-slate-900 border border-slate-700 text-slate-300"
                        >
                            #{tag}
                        </span>
                    ))}
                </div>
            )}

            <CommentsSection videoId={video.id} currentUser={currentUser} />
        </div>
    );
}
