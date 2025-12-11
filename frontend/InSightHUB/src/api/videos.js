// frontend/InSightHUB/src/api/videos.js

// Azure backend base URL (note: ends with /api, NOT /api/videos)

/* const API_BASE =
    "https://insighthub-api-exgwaedah0hghneu.uksouth-01.azurewebsites.net/api";
 */   

const API_BASE =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:4000/api";

 // For local dev only you could do:
/* const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:4000/api";
 */
function buildQuery(params = {}) {
    const search = new URLSearchParams();
    if (params.q) search.set("q", params.q);
    if (params.sort) search.set("sort", params.sort);
    return search.toString();
}

// GET /api/videos?q=&sort=
export async function fetchVideos({ q = "", sort = "latest" } = {}) {
    const query = buildQuery({ q, sort });
    const url = `${API_BASE}/videos${query ? `?${query}` : ""}`;

    const res = await fetch(url);
    if (!res.ok) {
        throw new Error(`Failed to fetch videos (${res.status})`);
    }
    return res.json();
}

// GET /api/videos/trending/list
export async function fetchTrendingVideos() {
    const res = await fetch(`${API_BASE}/videos/trending/list`);
    if (!res.ok) {
        throw new Error(`Failed to fetch trending videos (${res.status})`);
    }
    return res.json();
}

// POST /api/videos/:id/like
export async function likeVideo(id) {
    const res = await fetch(`${API_BASE}/videos/${id}/like`, {
        method: "POST",
    });
    if (!res.ok) {
        throw new Error(`Failed to like video (${res.status})`);
    }
    return res.json();
}
