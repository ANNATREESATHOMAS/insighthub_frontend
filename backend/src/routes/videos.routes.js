import path from "node:path";
import { fileURLToPath } from "node:url";
import multer from "multer";
import { Router } from "express";
import { uploadToAzureBlob, isAzureEnabled } from "../azure/blobClient.js";
import { analyzeSentimentForText } from "../azure/sentimentClient.js";
import {
    createVideo,
    listVideos,
    getVideoById,
    incrementViews,
    incrementLikes,
    getTrendingVideos,
    addComment,
    getComments,
} from "../data/videos.store.js";


const router = Router();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Multer config stays same...
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, path.join(__dirname, "..", "..", "uploads"));
    },
    filename: (req, file, cb) => {
        const safeName = file.originalname.replace(/\s+/g, "_");
        cb(null, Date.now() + "_" + safeName);
    },
});

const upload = multer({
    storage,
    limits: {
        fileSize: 50 * 1024 * 1024,
    },
    fileFilter: (req, file, cb) => {
        if (file.mimetype !== "video/mp4") {
            return cb(new Error("Only MP4 videos are allowed"));
        }
        cb(null, true);
    },
});

router.post("/", upload.single("video"), async (req, res, next) => {
    try {
        const { title, description } = req.body;
        const uploader = (req.body.uploadedBy || "anonymous").trim();

        if (!title || !req.file) {
            return res.status(400).json({ error: "Title and video file are required" });
        }

        const localPath = req.file.path;
        const localFileName = path.basename(localPath);

        let publicUrl;

        // Azure Blob or local uploads (you already have this):
        try {
            if (isAzureEnabled()) {
                console.log(" Using Azure Blob Storage...");
                const blobUrl = await uploadToAzureBlob(localPath, localFileName);
                console.log(" Uploaded to Azure:", blobUrl);
                publicUrl = blobUrl;
            } else {
                console.log(" Azure disabled → using local disk /uploads/");
                publicUrl = `/uploads/${localFileName}`;
            }
        } catch (azureErr) {
            console.error("Azure upload failed, falling back to local:", azureErr);
            publicUrl = `/uploads/${localFileName}`;
        }

        //  sentiment + tags from Azure Language service
        const textForAnalysis = `${title} ${description || ""}`.trim();
        const { sentiment, keyPhrases } = await analyzeSentimentForText(textForAnalysis);

        const video = await createVideo({
            title,
            description: description || "",
            filePath: localPath,
            publicUrl,
            sentiment,                // << stored in Cosmos
            tags: keyPhrases,
            uploadedAt: new Date().toISOString(),
            uploadedBy: uploader,         // << stored in Cosmos
        });

        res.status(201).json(video);
    } catch (err) {
        console.error("Upload error:", err);
        next(err);
    }
});


router.get("/", async (req, res, next) => {
    try {
        let videos = await listVideos();

        const q = (req.query.q || "").toLowerCase();
        const sort = (req.query.sort || "latest").toLowerCase();

        if (q) {
            videos = videos.filter((v) => {
                const haystack = `${v.title} ${v.description}`.toLowerCase();
                return haystack.includes(q);
            });
        }

        // ↕ SORT
        let sorted = [...videos];
        if (sort === "views") {
            sorted.sort((a, b) => (b.views || 0) - (a.views || 0));
        } else if (sort === "likes") {
            sorted.sort((a, b) => (b.likes || 0) - (a.likes || 0));
        } else {
            sorted.sort(
                (a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt)
            );
        }

        res.json(sorted);
    } catch (err) {
        next(err);
    }
});

// GET /api/videos/trending/list
router.get("/trending/list", async (req, res, next) => {
    try {
        const trending = await getTrendingVideos(5);
        res.json(trending);
    } catch (err) {
        next(err);
    }
});

// GET /api/videos/:id – details + increment views
router.get("/:id", async (req, res, next) => {
    try {
        const { id } = req.params;
        const video = await incrementViews(id);

        if (!video) {
            return res.status(404).json({ error: "Video not found" });
        }

        res.json(video);
    } catch (err) {
        next(err);
    }
});

// POST /api/videos/:id/like  -> increment like counter
router.post("/:id/like", async (req, res, next) => {
    try {
        const { id } = req.params;
        const video = await incrementLikes(id);

        if (!video) {
            return res.status(404).json({ error: "Video not found" });
        }

        res.json({ likes: video.likes });
    } catch (err) {
        next(err);
    }
});

// GET /api/videos/:id/comments -> list comments
router.get("/:id/comments", async (req, res, next) => {
    try {
        const { id } = req.params;
        const comments = await getComments(id);

        if (!comments) {
            return res.status(404).json({ error: "Video not found" });
        }

        res.json(comments);
    } catch (err) {
        next(err);
    }
});

router.post("/:id/comments", async (req, res, next) => {
    try {
        const { id } = req.params;
        const { author, text } = req.body;

        if (!text || !text.trim()) {
            return res.status(400).json({ error: "Comment text is required" });
        }

        //Azure sentiment for this comment text
        const { sentiment } = await analyzeSentimentForText(text);

        const comment = await addComment(id, {
            author,
            text,
            sentiment,
        });

        if (!comment) {
            return res.status(404).json({ error: "Video not found" });
        }

        res.status(201).json(comment);
    } catch (err) {
        next(err);
    }
});



export default router;
