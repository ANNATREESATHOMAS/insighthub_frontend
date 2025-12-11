import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function LoginPage({ setCurrentUser }) {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const navigate = useNavigate();

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!name.trim()) return;

        const user = {
            name: name.trim(),
            email: email.trim() || null,
        };

        localStorage.setItem("insighthubUser", JSON.stringify(user));
        setCurrentUser(user);
        navigate("/"); // back to feed
    };

    return (
        <div className="max-w-md mx-auto mt-24 bg-slate-900/80 border border-slate-700 rounded-2xl p-8 shadow-lg">
            <h1 className="text-2xl font-semibold mb-6 text-purple-300">
                Sign in to InSightHUB
            </h1>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <input
                        type="text"
                        className="w-full rounded-lg bg-slate-800 border border-slate-600 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Username"
                        required
                    />
                </div>
                <div>
                    <input
                        type="email"
                        className="w-full rounded-lg bg-slate-800 border border-slate-600 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="id@example.com"
                    />
                </div>
                <button
                    type="submit"
                    className="w-full bg-purple-600 hover:bg-purple-500 transition rounded-lg py-2 font-semibold"
                >
                    Continue
                </button>
            </form>
        </div>
    );
}
