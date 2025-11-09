import userService from "../services/userService.js";

export const getUser = async (req, res) => {
  try {
    const result = await userService.getUserById(req.user.id);
    res.status(result.success ? 200 : 404).json(result);
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const getAllUsers = async (req, res) => {
  try {
    const result = await userService.getAllUsers();
    res.status(result.success ? 200 : 500).json(result);
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const updateUser = async (req, res) => {
  try {
    const result = await userService.updateUser(
      req.user,
      req.params.id,
      req.body
    );
    res.status(result.success ? 200 : 400).json(result);
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const deleteUser = async (req, res) => {
  try {
    const result = await userService.deleteUser(req.params.id);
    res.status(200).json(result);
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};
