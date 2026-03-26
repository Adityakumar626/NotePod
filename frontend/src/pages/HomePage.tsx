import React, { useState, useMemo, useEffect } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { useNavigate } from "react-router";
import { Plus, NotebookPen, Trash2, Pin, Check, Edit3 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export type Category = "Work" | "Personal" | "Ideas" | "Health" | "General";

export interface Note {
  _id: string;
  title: string;
  content: string;
  date: string;
  category: Category;
  isPinned: boolean;
  createdAt: string;
}

const domainStyles: Record<
  Category,
  { bg: string; text: string; border: string; dot: string; gradient: string }
> = {
  Work: {
    bg: "bg-indigo-50/50",
    text: "text-indigo-700",
    border: "border-indigo-100",
    dot: "bg-indigo-500",
    gradient: "hover:bg-indigo-400",
  },
  Personal: {
    bg: "bg-emerald-50/50",
    text: "text-emerald-700",
    border: "border-emerald-100",
    dot: "bg-emerald-500",
    gradient: "hover:bg-emerald-400",
  },
  Ideas: {
    bg: "bg-amber-50/50",
    text: "text-amber-700",
    border: "border-amber-100",
    dot: "bg-amber-500",
    gradient: "hover:bg-amber-400",
  },
  Health: {
    bg: "bg-rose-50/50",
    text: "text-rose-700",
    border: "border-rose-100",
    dot: "bg-rose-500",
    gradient: "hover:bg-rose-400",
  },
  General: {
    bg: "bg-slate-50/50",
    text: "text-slate-700",
    border: "border-slate-100",
    dot: "bg-slate-500",
    gradient: "hover:bg-slate-400",
  },
};

const NoteApp: React.FC = () => {
  const [notes, setNotes] = useState<Note[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [loading, setloading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchNotes = async () => {
      try {
        setloading(true);
        const res = await axios.get("http://localhost:3000/api/notes");
        setNotes(res.data);
      } catch (error) {
        toast.error("Failed to load notes");
      } finally {
        setloading(false);
      }
    };
    fetchNotes();
  }, []);

  const handleSave = async (noteData: {
    title: string;
    content: string;
    category: Category;
  }) => {
    if (!noteData.title.trim() || !noteData.content.trim()) {
      toast.error("Title and content are required");
      return;
    }

    if (editingNote) {
      const isUnchanged =
        editingNote.title === noteData.title.trim() &&
        editingNote.content === noteData.content.trim() &&
        editingNote.category === noteData.category;

      if (isUnchanged) {
        toast("No changes made", { icon: "ℹ️" });
        closeModal();
        return;
      }
    }

    try {
      if (editingNote) {
        const res = await axios.put(
          `http://localhost:3000/api/notes/${editingNote._id}`,
          noteData,
        );
        setNotes((prev) =>
          prev.map((n) => (n._id === editingNote._id ? res.data : n)),
        );
        toast.success("Note updated");
      } else {
        const res = await axios.post("http://localhost:3000/api/notes", {
          ...noteData,
          isPinned: false,
        });
        setNotes([res.data, ...notes]);
        toast.success("Note saved");
      }
      closeModal();
    } catch (error) {
      toast.error("Error saving note");
    }
  };

  const togglePin = async (id: string) => {
    try {
      const noteToToggle = notes.find((n) => n._id === id);
      if (!noteToToggle) return;

      const newStatus = !noteToToggle.isPinned;

      const res = await axios.patch(`http://localhost:3000/api/notes/${id}`, {
        isPinned: newStatus,
      });

      setNotes((currentNotes) =>
        currentNotes.map((n) => {
          if (n._id === id) {
            const serverPinnedStatus =
              res.data.isPinned !== undefined ? res.data.isPinned : newStatus;
            return { ...n, isPinned: serverPinnedStatus };
          }
          return n;
        }),
      );

      toast.success(newStatus ? "Pinned to top" : "Unpinned");
    } catch (error) {
      console.error("Pin error:", error);
      toast.error("Failed to sync pin with server");
    }
  };

  const deleteNote = async (id: string) => {
    try {
      await axios.delete(`http://localhost:3000/api/notes/${id}`);
      setNotes((prev) => prev.filter((n) => n._id !== id));
      toast.error("Note deleted");
    } catch (error) {
      toast.error("Failed to delete note");
    }
  };

  const openEditModal = (note: Note) => {
    setEditingNote(note);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingNote(null);
  };

  const processedNotes = useMemo(() => {
    const sorted = [...notes].sort((a, b) =>
      a.isPinned === b.isPinned ? 0 : a.isPinned ? -1 : 1,
    );
    return sorted.filter(
      (n) =>
        n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        n.content.toLowerCase().includes(searchQuery.toLowerCase()),
    );
  }, [notes, searchQuery]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-20">
      <nav className="sticky top-0 z-30 px-4 md:px-8 py-4 bg-white/70 backdrop-blur-md border-b border-slate-200 flex flex-col sm:flex-row items-center gap-4 justify-between">
        <div className="flex items-center justify-between w-full sm:w-auto gap-3">
          <div className="flex items-center gap-3">
            <NotebookPen className="text-indigo-600" size={24} />
            <h1 className="text-xl font-bold tracking-tight">NotePod</h1>
          </div>
          <div className="sm:hidden w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-white text-xs font-bold shadow-md">
            ADK
          </div>
        </div>

        <input
          type="text"
          placeholder="Search notes..."
          className="w-full max-w-md px-5 py-2 bg-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all"
          onChange={(e) => setSearchQuery(e.target.value)}
        />

        <div className="hidden sm:flex w-10 h-10 rounded-full bg-indigo-600 items-center justify-center text-white font-bold shadow-md shrink-0">
          ADK
        </div>
      </nav>

      <main className="max-w-7xl mx-auto p-8">
        {loading ? (
          <div className="text-center py-20 text-slate-400 font-medium">
            Loading notes...
          </div>
        ) : (
          <motion.div layout className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <AnimatePresence mode="popLayout">
              {processedNotes.map((note) => {
                const styles = domainStyles[note.category || "General"];

                return (
                  <motion.div
                    key={note._id}
                    layout
                    onClick={() => navigate(`/note/${note._id}`)}
                    whileHover={{ y: -8, scale: 1.02 }}
                    transition={{ type: "spring", stiffness: 400, damping: 17 }}
                    className={`group relative p-0.5 rounded-[2.6rem] transition-all duration-300 
                    ${
                      note.isPinned
                        ? "bg-indigo-500 shadow-xl shadow-indigo-100"
                        : `bg-transparent hover:bg-indigo-400 shadow-sm hover:shadow-xl`
                    }`}
                  >
                    <div className="bg-white/95 backdrop-blur-xl p-7 rounded-[2.5rem] h-full w-full flex flex-col transition-all group-hover:bg-white">
                      <div className="flex justify-between items-start mb-4">
                        <div
                          className={`flex items-center gap-2 px-3 py-1 rounded-full border ${styles.bg} ${styles.text} ${styles.border}`}
                        >
                          <div
                            className={`w-1.5 h-1.5 rounded-full ${styles.dot}`}
                          />
                          <span className="text-[10px] font-bold uppercase tracking-wider">
                            {note.category}
                          </span>
                        </div>

                        <div className="flex gap-1 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-all duration-300">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              togglePin(note._id);
                            }}
                            className={`p-2 rounded-xl ${note.isPinned ? "text-indigo-600 bg-indigo-50" : "text-slate-400 hover:bg-slate-100"}`}
                          >
                            <Pin
                              size={16}
                              fill={note.isPinned ? "currentColor" : "none"}
                            />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              openEditModal(note);
                            }}
                            className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl"
                          >
                            <Edit3 size={16} />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteNote(note._id);
                            }}
                            className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>

                      <h3 className="font-bold text-lg mb-2 truncate group-hover:text-indigo-600 transition-colors">
                        {note.title}
                      </h3>
                      <p className="text-slate-500 text-sm line-clamp-3 leading-relaxed">
                        {note.content}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </motion.div>
        )}
      </main>

      <button
        onClick={() => navigate("/create")}
        className="fixed bottom-8 right-8 bg-indigo-600 text-white p-5 rounded-full shadow-2xl hover:scale-105 active:scale-95 transition-all z-40"
      >
        <Plus size={28} />
      </button>

      <AnimatePresence>
        {isModalOpen && (
          <NoteModal
            initialData={editingNote}
            onClose={closeModal}
            onSave={handleSave}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

const NoteModal = ({
  initialData,
  onClose,
  onSave,
}: {
  initialData: Note | null;
  onClose: () => void;
  onSave: (note: any) => void;
}) => {
  const [title, setTitle] = useState(initialData?.title || "");
  const [content, setContent] = useState(initialData?.content || "");
  const [category, setCategory] = useState<Category>(
    initialData?.category || "General",
  );

  const isUnchanged = initialData
    ? title === initialData.title &&
      content === initialData.content &&
      category === initialData.category
    : false;

  const isInvalid = !title.trim() || !content.trim();

  return (
    <div className="fixed inset-0 z-100 flex items-end sm:items-center justify-center p-4 sm:p-6 bg-slate-900/60 backdrop-blur-sm">
      <motion.div
        initial={{ y: "100%", opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: "100%", opacity: 0 }}
        transition={{ type: "spring", damping: 25, stiffness: 300 }}
        className="bg-white w-full max-w-lg rounded-t-[2.5rem] sm:rounded-[2.5rem] p-6 md:p-8 shadow-2xl max-h-[95vh] overflow-y-auto"
      >
        <div className="w-12 h-1.5 bg-slate-200 rounded-full mx-auto mb-6 sm:hidden" />

        <h2 className="text-2xl font-black mb-6 tracking-tight text-slate-800">
          {initialData ? "Edit Note" : "New Note"}
        </h2>

        <input
          autoFocus
          value={title}
          placeholder="Note Title"
          className="w-full text-xl font-bold outline-none mb-4 placeholder:text-slate-300 text-slate-900 bg-transparent"
          onChange={(e) => setTitle(e.target.value)}
        />

        <textarea
          value={content}
          placeholder="Start typing your thoughts..."
          rows={6}
          className="w-full outline-none text-slate-600 mb-6 resize-none leading-relaxed text-base md:text-lg bg-transparent"
          onChange={(e) => setContent(e.target.value)}
        />

        <div className="mb-8">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-3">
            Category
          </p>
          <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar -mx-2 px-2">
            {(["Work", "Personal", "Ideas", "Health", "General"] as const).map(
              (cat) => (
                <button
                  key={cat}
                  onClick={() => setCategory(cat)}
                  className={`px-4 py-2 rounded-full text-xs font-bold transition-all whitespace-nowrap border ${
                    category === cat
                      ? "bg-indigo-600 border-indigo-600 text-white shadow-md"
                      : "bg-white border-slate-100 text-slate-500 hover:border-slate-200"
                  }`}
                >
                  {cat}
                </button>
              ),
            )}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <button
            disabled={isUnchanged || isInvalid}
            onClick={() => onSave({ title, content, category })}
            className={`flex-1 py-4 rounded-2xl font-bold flex items-center justify-center gap-2 transition-all 
            ${
              isUnchanged || isInvalid
                ? "bg-slate-200 text-slate-400 cursor-not-allowed"
                : "bg-indigo-600 text-white hover:bg-indigo-700 active:scale-95"
            }`}
          >
            <Check size={20} />
            {initialData ? "Update Note" : "Save Note"}
          </button>
          <button
            onClick={onClose}
            className="flex-1 sm:flex-none px-6 py-4 bg-slate-100 rounded-2xl font-bold text-slate-500 hover:bg-slate-200 active:scale-95 transition-all order-2 sm:order-1"
          >
            Cancel
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default NoteApp;
