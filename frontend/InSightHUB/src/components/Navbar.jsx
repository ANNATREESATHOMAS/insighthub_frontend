import { Link, useNavigate } from "react-router-dom";

export default function Navbar({ currentUser, setCurrentUser }) {
    const navigate = useNavigate();

    const handleLogout = () => {
        localStorage.removeItem("insighthubUser");
        setCurrentUser(null);
        navigate("/");
    };

    return (
        <nav className="fixed top-0 left-0 right-0 z-20 bg-slate-950/95 border-b border-purple-700/40 backdrop-blur">
            <div className="max-w-6xl mx-auto px-6 py-3 flex items-center justify-between">
                <Link to="/" className="flex items-center gap-2">
                    <span className="text-2xl font-extrabold">
                        <span className="text-purple-400">InSight</span>
                        <span className="text-slate-100">HUB</span>
                    </span>
                </Link>

                <div className="flex items-center gap-6 text-sm text-slate-100">
                    <Link to="/" className="hover:text-purple-300 transition-colors">
                        Feed
                    </Link>

                    <Link
                        to="/upload"
                        className="hover:text-purple-300 transition-colors"
                    >
                        Upload
                    </Link>


                    {currentUser ? (
                        <div className="flex items-center gap-3">
                            <span className="text-xs sm:text-sm text-slate-200">
                                Hi,&nbsp;
                                <span className="font-semibold text-purple-300">
                                    {currentUser.name}
                                </span>
                            </span>
                            <button
                                onClick={handleLogout}
                                className="text-xs px-4 py-1.5 rounded-full border border-slate-500 text-slate-100 hover:bg-slate-800 hover:border-purple-400 transition-colors"
                            >
                                Logout
                            </button>
                        </div>
                    ) : (
                        <button
                            onClick={() => navigate("/login")}
                            className="text-xs sm:text-sm px-4 py-1.5 rounded-full bg-purple-600 text-white hover:bg-purple-500 transition-colors"
                        >
                            Login
                        </button>
                    )}
                </div>
            </div>
        </nav>
    );
}
