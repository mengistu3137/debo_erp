// controllers/letterController.js
import letterService from "../services/letterService.js";

export const createLetter = async (req, res) => {
  try {
    const result = await letterService.createLetter(req);
    return res.status(result.success ? 201 : 400).json(result);
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getLetters = async (req, res) => {
  try {
    const result = await letterService.getLetters(req);
    return res.status(result.success ? 200 : 400).json(result);
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getLetterById = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await letterService.getLetterById(id);
    return res.status(result.success ? 200 : 404).json(result);
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const updateLetter = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await letterService.updateLetter(id, req);
    return res.status(result.success ? 200 : 400).json(result);
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteLetter = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await letterService.deleteLetter(id);
    return res.status(result.success ? 200 : 400).json(result);
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const sendLetterForApproval = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await letterService.sendForApproval(id);
    return res.status(result.success ? 200 : 400).json(result);
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const approveLetter = async (req, res) => {
  try {
    const { id } = req.params;
    const { approvedById } = req.body;
    const result = await letterService.approveLetter(id, approvedById);
    return res.status(result.success ? 200 : 400).json(result);
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const rejectLetter = async (req, res) => {
  try {
    const { id } = req.params;
    const { approvedById, notes } = req.body;
    const result = await letterService.rejectLetter(id, approvedById, notes);
    return res.status(result.success ? 200 : 400).json(result);
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
