import Note from "../models/Note.js";
// get request
export const getAllNotes = async (_, res) => {
  try {
    const notes = await Note.find().sort({ createdAt: -1 }); // -1 will sort in desc, order (newest first )
    res.status(200).json(notes);
  } catch (error) {
    console.error("error in getAllNotes", error);
    res.status(500).json({ message: "internal server error" });
  }
};

// post request
export const createNotes = async (req, res) => {
  try {
    const { title, content, category } = req.body;
    const note = new Note({ title, content, category: category || "General" });
    const savedNote = await note.save();
    res.status(201).json(savedNote);
    console.log(title, content);
  } catch (error) {
    console.error("error in createNotes", error);
    res.status(500).json({ message: "internal server error" });
  }
};

// put request
export const updateNotes = async (req, res) => {
  try {
    const { title, content, category } = req.body;
    const updatedNote = await Note.findByIdAndUpdate(
      req.params.id,
      { title, content, category },
      { returnDocument: 'after' },
    );
    // if there is no such note present(condition)
    if (!updatedNote) return res.status(404).json({ message: "not found!" });
    res.status(200).json(updatedNote);
  } catch (error) {
    console.error("error in updateNotes", error);
    res.status(500).json({ message: "internal server error" });
  }
};

// delete request
export const deleteNotes = async (req, res) => {
  // res.status(200).json({ message: "deleted   note!" });
  try {
    const deletedNote = await Note.findByIdAndDelete(req.params.id);
    if (!deletedNote) return res.status(404).json({ message: "not found!" });
    res.json("note deleted Successfully! ");
  } catch (error) {
    console.error("error in deleteNotes", error);
    res.status(500).json({ message: "internal server error" });
  }
};

export const getNoteByID = async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) return res.status(404).json({ message: "not found!" });
    res.status(200).json(note);
  } catch (error) {
    console.error("error in getNoteByID", error);
    res.status(500).json({ message: "internal server error" });
  }
};

export const togglePinNote = async (req, res) => {
  try {
    const { isPinned } = req.body;

    // Using { new: true } ensures the response 'updatedNote'
    // contains the NEW value of isPinned, not the old one.
    const updatedNote = await Note.findByIdAndUpdate(
      req.params.id,
      { isPinned },
      { returnDocument: 'after' },
    );

    if (!updatedNote)
      return res.status(404).json({ message: "Note not found" });

    res.status(200).json(updatedNote);
  } catch (error) {
    console.error("error in togglePinNote", error);
    res.status(500).json({ message: "internal server error" });
  }
};
