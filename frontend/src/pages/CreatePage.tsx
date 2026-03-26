import React, { useState, useEffect } from "react";
import { ChevronLeft, Check, Hash, Clock } from "lucide-react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import axios from "axios";
import { useNavigate } from "react-router";

type Category = "Work" | "Personal" | "Ideas" | "Health";

const CreateNotePage = () => {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState<Category>("Ideas");
  const [currentTime, setCurrentTime] = useState(new Date());
  const [loading, setloading] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000);

    return () => clearInterval(timer);
  }, []);

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!title.trim() || !content.trim()) {
      toast.error("All fields Required!");
      return;
    }
    setloading(true);

    try {
      await axios.post("http://localhost:3000/api/notes", {
        title,
        content,
        category,
      });
      toast.success("Note Created Successfully!");
      navigate("/");
    } catch (error) {
      console.log("Error creating note", error);
      toast.error("Failed to create note");
    } finally {
      setloading(false);
    }
  };

  const formattedTime = currentTime.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-screen bg-white text-slate-900 selection:bg-indigo-100 selection:text-indigo-700"
    >
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md px-6 py-4 border-b border-slate-100">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <button
            onClick={() => {
              navigate("/");
            }}
            className="group flex items-center gap-2 text-slate-400 hover:text-slate-900 transition-all font-medium"
          >
            <ChevronLeft
              size={20}
              className="group-hover:-translate-x-1 transition-transform"
            />
            <span>Discard</span>
          </button>

          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2 text-slate-400 px-4 border-r border-slate-100 mr-2">
              <Clock size={16} className="text-indigo-500" />
              <span className="text-xs font-black tracking-widest uppercase">
                {formattedTime}
              </span>
            </div>

            <button
              onClick={() => handleSubmit()}
              disabled={loading}
              className="bg-indigo-600 text-white px-8 py-2.5 rounded-2xl font-bold flex items-center gap-2 hover:bg-indigo-700 disabled:opacity-50 transition-all"
            >
              {loading ? (
                "Saving..."
              ) : (
                <>
                  <Check size={18} strokeWidth={3} />
                  <span>Save Note</span>
                </>
              )}
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto px-6 pt-16 pb-32">
        <motion.div
          initial={{ y: 10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="flex flex-wrap gap-2 mb-12"
        >
          {(["Work", "Personal", "Ideas", "Health"] as Category[]).map(
            (cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`flex items-center gap-2 px-5 py-2 rounded-full text-xs font-bold transition-all border ${
                  category === cat
                    ? "bg-slate-900 text-white border-slate-900 shadow-xl scale-105"
                    : "bg-transparent text-slate-400 border-slate-100 hover:border-slate-300"
                }`}
              >
                <Hash size={12} />
                {cat}
              </button>
            ),
          )}
        </motion.div>

        {/* Input Area */}
        <div className="space-y-10">
          <motion.input
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
            autoFocus
            type="text"
            placeholder="Enter a Title..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full text-6xl font-black outline-none placeholder:text-slate-100 tracking-tighter bg-transparent"
          />

          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            <textarea
              placeholder="The story begins here..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full min-h-125 text-2xl leading-relaxed outline-none text-slate-600 placeholder:text-slate-100 resize-none bg-transparent font-medium"
            />
          </motion.div>
        </div>
      </main>
    </motion.div>
  );
};

export default CreateNotePage;
