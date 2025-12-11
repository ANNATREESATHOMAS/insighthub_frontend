import { v4 as uuidv4 } from "uuid";
import { isCosmosEnabled, getCosmosContainer } from "../azure/cosmosClient.js";

let memoryVideos = []; // fallback store

function createBaseVideo(data) {
    const now = new Date().toISOString();
    return {
        id: data.id || uuidv4(),
        title: data.title,
        description: data.description || "",
        filePath: data.filePath || "",
        publicUrl: data.publicUrl,
        uploadedAt: data.uploadedAt || now,
        uploadedBy: data.uploadedBy || "anonymous",
        views: data.views ?? 0,
        likes: data.likes ?? 0,
        sentiment: data.sentiment || null,
        tags: Array.isArray(data.tags) ? data.tags : [],
        comments: Array.isArray(data.comments) ? data.comments : [],
    };
}


// CREATE
export async function createVideo(data) {
    const video = createBaseVideo(data);

    if (isCosmosEnabled()) {
        const container = await getCosmosContainer();
        await container.items.create(video);
    } else {
        memoryVideos.push(video);
    }

    return video;
}

// LIST ALL
export async function listVideos() {
    if (isCosmosEnabled()) {
        const container = await getCosmosContainer();
        const querySpec = { query: "SELECT * FROM c ORDER BY c.uploadedAt DESC" };
        const { resources } = await container.items.query(querySpec).fetchAll();
        return resources;
    }
    return [...memoryVideos].sort(
        (a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt)
    );
}

// GET BY ID
export async function getVideoById(id) {
    if (isCosmosEnabled()) {
        const container = await getCosmosContainer();
        try {
            const { resource } = await container.item(id, id).read();
            return resource || null;
        } catch {
            return null;
        }
    }
    return memoryVideos.find((v) => v.id === id) || null;
}

// INCREMENT VIEWS
export async function incrementViews(id) {
    if (isCosmosEnabled()) {
        const container = await getCosmosContainer();
        try {
            const { resource: video } = await container.item(id, id).read();
            if (!video) return null;
            video.views = (video.views || 0) + 1;
            const { resource: updated } = await container.item(id, id).replace(video);
            return updated;
        } catch {
            return null;
        }
    }
    const video = memoryVideos.find((v) => v.id === id);
    if (!video) return null;
    video.views = (video.views || 0) + 1;
    return video;
}

// INCREMENT LIKES
export async function incrementLikes(id) {
    if (isCosmosEnabled()) {
        const container = await getCosmosContainer();
        try {
            const { resource: video } = await container.item(id, id).read();
            if (!video) return null;
            video.likes = (video.likes || 0) + 1;
            const { resource: updated } = await container.item(id, id).replace(video);
            return updated;
        } catch {
            return null;
        }
    }
    const video = memoryVideos.find((v) => v.id === id);
    if (!video) return null;
    video.likes = (video.likes || 0) + 1;
    return video;
}

export async function addComment(id, { author, text, sentiment }) {
    const trimmed = (text || "").trim();
    if (!trimmed) return null;

    if (isCosmosEnabled()) {
        const container = await getCosmosContainer();
        try {
            const { resource: video } = await container.item(id, id).read();
            if (!video) return null;
            if (!Array.isArray(video.comments)) video.comments = [];

            const comment = {
                id: uuidv4(),
                author: (author || "Anonymous").trim(),
                text: trimmed,
                sentiment: sentiment || null,                 
                createdAt: new Date().toISOString(),
            };

            video.comments.unshift(comment);
            await container.item(id, id).replace(video);
            return comment;
        } catch {
            return null;
        }
    }

    // in-memory fallback
    const video = memoryVideos.find((v) => v.id === id);
    if (!video) return null;
    if (!Array.isArray(video.comments)) video.comments = [];

    const comment = {
        id: uuidv4(),
        author: (author || "Anonymous").trim(),
        text: trimmed,
        sentiment: sentiment || null,
        createdAt: new Date().toISOString(),
    };

    video.comments.unshift(comment);
    return comment;
}



// GET COMMENTS
export async function getComments(id) {
    if (isCosmosEnabled()) {
        const container = await getCosmosContainer();
        try {
            const { resource: video } = await container.item(id, id).read();
            if (!video) return null;
            return video.comments || [];
        } catch {
            return null;
        }
    }
    const video = memoryVideos.find((v) => v.id === id);
    if (!video) return null;
    return video.comments || [];
}

// TRENDING
export async function getTrendingVideos(limit = 6) {
    const videos = await listVideos();
    return videos
        .sort(
            (a, b) =>
                (b.likes || 0) + (b.views || 0) - ((a.likes || 0) + (a.views || 0))
        )
        .slice(0, limit);
}
