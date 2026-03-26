import express from "express";
import {
  createNotes,
  deleteNotes,
  getAllNotes,
  updateNotes,
  getNoteByID,
  togglePinNote,
} from "../controllers/notesController.js";

const router = express.Router();

router.get("/", getAllNotes);
router.get("/:id", getNoteByID);
router.post("/", createNotes);
router.put("/:id", updateNotes);
router.delete("/:id", deleteNotes);
router.patch("/:id", togglePinNote);

export default router;
