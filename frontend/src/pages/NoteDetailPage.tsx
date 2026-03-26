import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router";
import axios from "axios";
import {
  ArrowLeft,
  Calendar,
  Loader2,
  Tag,
  Edit3,
  Save,
  X,
} from "lucide-react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import type { Note, Category } from "./HomePage";

const NoteDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  // State Management
  const [note, setNote] = useState<Note | null>(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);

  // Edit Form State
  const [editTitle, setEditTitle] = useState("");
  const [editContent, setEditContent] = useState("");
  const [editCategory, setEditCategory] = useState<Category>("General");

  useEffect(() => {
    const fetchNote = async () => {
      try {
        setLoading(true);
        const res = await axios.get(`http://localhost:3000/api/notes/${id}`);
        setNote(res.data);
        // Initialize form fields
        setEditTitle(res.data.title);
        setEditContent(res.data.content);
        setEditCategory(res.data.category);
      } catch (error) {
        toast.error("Failed to fetch note");
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchNote();
  }, [id]);

  const handleSave = async () => {
    // 1. Validation Check: Prevent empty saves
    if (!editTitle.trim() || !editContent.trim()) {
      toast.error("Title and Content cannot be empty!");
      return;
    }

    // 2. "No Change" Check
    const isUnchanged =
      note?.title === editTitle.trim() &&
      note?.content === editContent.trim() &&
      note?.category === editCategory;

    if (isUnchanged) {
      // just go back to read mode
      setIsEditing(false);
      return;
    }

    // 3. Proceed with API call if there ARE changes
    try {
      const updatedData = {
        title: editTitle.trim(),
        content: editContent.trim(),
        category: editCategory,
      };

      const res = await axios.put(
        `http://localhost:3000/api/notes/${id}`,
        updatedData,
      );

      setNote(res.data);
      setIsEditing(false);
      toast.success("Note updated successfully!");
    } catch (error) {
      toast.error("Failed to update note");
    }
  };

  if (loading)
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="animate-spin text-indigo-600" size={40} />
      </div>
    );

  if (!note) return <div className="p-20 text-center">Note not found.</div>;

  return (
    <div className="min-h-screen bg-white">
      {/* Navbar */}
      <nav className="p-6 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white/80 backdrop-blur-md z-10">
        <button
          onClick={() => navigate("/")}
          className="flex items-center gap-2 text-slate-500 hover:text-indigo-600 transition-colors"
        >
          <ArrowLeft size={20} /> Back
        </button>

        <div className="flex gap-3">
          {isEditing ? (
            <>
              <button
                onClick={handleSave}
                className={`flex items-center gap-2 px-5 py-2 rounded-xl font-bold transition-all ${
                  note?.title === editTitle.trim() &&
                  note?.content === editContent.trim() &&
                  note?.category === editCategory
                    ? "bg-slate-200 text-slate-600 hover:bg-slate-300 shadow-none" // Grey/Cancel style
                    : "bg-indigo-600 text-white shadow-lg shadow-indigo-200 hover:bg-indigo-700" // Indigo/Save style
                }`}
              >
                {/* color and icon change logic */}
                {note?.title === editTitle.trim() &&
                note?.content === editContent.trim() &&
                note?.category === editCategory ? (
                  <>
                    <X size={18} /> Cancel
                  </>
                ) : (
                  <>
                    <Save size={18} /> Save Changes
                  </>
                )}
              </button>
            </>
          ) : (
            <button
              onClick={() => setIsEditing(true)}
              className="flex items-center gap-2 px-5 py-2 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition-all"
            >
              <Edit3 size={18} /> Edit Note
            </button>
          )}
        </div>
      </nav>

      <motion.main layout className="max-w-4xl mx-auto px-8 py-12">
        <header className="mb-10">
          <div className="flex items-center gap-2 text-slate-400 text-sm mb-4">
            <Calendar size={16} />
            <span>
              Created on {new Date(note.createdAt).toLocaleDateString()}
            </span>
          </div>

          {isEditing ? (
            <div className="space-y-4">
              <input
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                className={`text-5xl font-black w-full outline-none border-b-2 pb-2 transition-colors ${
                  !editTitle.trim()
                    ? "border-red-300 focus:border-red-500"
                    : "border-transparent focus:border-indigo-100"
                }`}
                placeholder="Title cannot be empty..."
              />
              <div className="flex gap-2">
                {(
                  [
                    "Work",
                    "Personal",
                    "Ideas",
                    "Health",
                    "General",
                  ] as Category[]
                ).map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setEditCategory(cat)}
                    className={`px-3 py-1 rounded-full text-xs font-bold transition-all ${editCategory === cat ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-500"}`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              <h1 className="text-5xl font-black text-slate-900 leading-tight">
                {note.title}
              </h1>
              <div className="flex items-center gap-2 mt-4 px-3 py-1 bg-indigo-50 text-indigo-600 rounded-full text-xs font-bold w-fit">
                <Tag size={12} /> {note.category}
              </div>
            </>
          )}
          <div className="h-1.5 w-24 bg-indigo-600 mt-6 rounded-full" />
        </header>

        <section>
          {isEditing ? (
            <textarea
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              rows={15}
              className={`w-full text-xl leading-relaxed outline-none resize-none border-l-4 pl-6 transition-all ${
                !editContent.trim()
                  ? "border-red-300 focus:border-red-500"
                  : "border-slate-50 focus:border-indigo-500"
              }`}
              placeholder="Content cannot be empty..."
            />
          ) : (
            <p className="text-xl text-slate-600 leading-relaxed whitespace-pre-wrap font-medium">
              {note.content}
            </p>
          )}
        </section>
      </motion.main>
    </div>
  );
};

export default NoteDetailPage;
