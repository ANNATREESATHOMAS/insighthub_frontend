import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Upload({ currentUser }) {
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [video, setVideo] = useState(null);
    const [message, setMessage] = useState("");
    const [isError, setIsError] = useState(false);

    const navigate = useNavigate();

    // If user not logged in 
    if (!currentUser) {
        return (
            <div className="max-w-xl mx-auto mt-24 text-center text-slate-200">
                <h1 className="text-2xl font-bold mb-3">Login Required</h1>

                <p className="text-slate-400 mb-6">
                    You must be logged in to upload videos to InSightHUB.
                    Please log in to continue.
                </p>

                <button
                    onClick={() => navigate("/login")}
                    className="px-6 py-2 rounded-full bg-purple-600 hover:bg-purple-500 text-white font-medium transition"
                >
                    Go to Login
                </button>
            </div>
        );
    }


    async function handleUpload(e) {
        e.preventDefault();
        if (!video) return;

        const formData = new FormData();
        formData.append("title", title);
        formData.append("description", description);
        formData.append("video", video);
        formData.append("uploadedBy", currentUser?.name || "anonymous");

        try {
            const res = await fetch("http://localhost:4000/api/videos", {
                method: "POST",
                body: formData,
            });

            if (!res.ok) {
                throw new Error("Upload failed");
            }

            setIsError(false);
            setMessage("Upload successful! 🎉");
            setTitle("");
            setDescription("");
            setVideo(null);
        } catch (err) {
            console.error(err);
            setIsError(true);
            setMessage("Upload failed. Please try again.");
        }
    }

    return (
        <div className="max-w-2xl mx-auto p-6">
            <h1 className="text-3xl font-bold mb-6">Upload a Video</h1>

            {message && (
                <p
                    className={`mb-3 text-sm ${isError ? "text-red-400" : "text-green-400"
                        }`}
                >
                    {message}
                </p>
            )}

            <form onSubmit={handleUpload} className="flex flex-col gap-4">
                <input
                    type="text"
                    placeholder="Title"
                    required
                    className="p-2 rounded bg-gray-900 border border-gray-700"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                />

                <textarea
                    placeholder="Description"
                    className="p-2 rounded bg-gray-900 border border-gray-700"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                />

                <input
                    type="file"
                    accept="video/mp4"
                    required
                    onChange={(e) => setVideo(e.target.files[0])}
                    className="text-sm text-slate-200"
                />

                <button className="bg-purple-600 hover:bg-purple-700 py-2 rounded text-white font-medium">
                    Upload
                </button>
            </form>
        </div>
    );
}
