// services/letterService.js
import { getFileUrl } from "../middleware/upload.middleware.js";
import crudService from "./crudService.js";

const crud = new crudService();
const model = "letter";

class LetterService {
  /**
   * Create a new letter
   */
  async createLetter(req) {
    try {
      const {
        title,
        subject,
        body,
        referenceNo,
        senderOfficeId,
        receiverOfficeId,
        createdById,
        receiverName,
        receiverTitle,
        signedByName,
        signedByTitle,
        closingRemark,
        cc,
        notes,
        footerText,
      } = req.body;

      if (!title || !subject || !createdById)
        return {
          success: false,
          message: "Missing required fields: title, subject, or createdById.",
        };

      if (!senderOfficeId || !receiverOfficeId) {
        return {
          success: false,
          message: "Both senderOfficeId and receiverOfficeId are required.",
        };
      }

      const fileUrl = req.file ? getFileUrl(req.file) : null;

      const letterData = {
        title,
        subject,
        body: body || null,
        referenceNo: referenceNo || null,
        fileUrl,
        senderOfficeId,
        receiverOfficeId,
        createdById,
        receiverName: receiverName || null,
        receiverTitle: receiverTitle || null,
        signedByName: signedByName || null,
        signedByTitle: signedByTitle || null,
        closingRemark: closingRemark || null,
        cc: cc || null,
        notes: notes || null,
        footerText: footerText || null,
        status: "DRAFT",
      };

      return await crud.create(model, letterData);
    } catch (error) {
      return { success: false, message: error.message };
    }
  }

  /**
   * Get all letters (with pagination/search/filter)
   */
  async getLetters(req) {
    try {
      const queryOptions = crud.parseQueryParams(req.query);
      return await crud.findAll(model, {
        ...queryOptions,
        include: {
          senderOffice: true,
          receiverOffice: true,
          createdBy: true,
          approvedBy: true,
        },
      });
    } catch (error) {
      return { success: false, message: error.message };
    }
  }

  /**
   * Get single letter by ID
   */
  async getLetterById(id) {
    try {
      return await crud.findById(model, id, {
        include: {
          senderOffice: true,
          receiverOffice: true,
          createdBy: true,
          approvedBy: true,
        },
      });
    } catch (error) {
      return { success: false, message: error.message };
    }
  }

  /**
   * Update a letter
   */
  async updateLetter(id, req) {
    try {
      const {
        title,
        subject,
        body,
        referenceNo,
        receiverName,
        receiverTitle,
        signedByName,
        signedByTitle,
        closingRemark,
        cc,
        notes,
        footerText,
        status,
      } = req.body;

      const fileUrl = req.file ? getFileUrl(req.file) : undefined;

      const updateData = {
        title,
        subject,
        body,
        referenceNo,
        receiverName,
        receiverTitle,
        signedByName,
        signedByTitle,
        closingRemark,
        cc,
        notes,
        footerText,
        ...(fileUrl && { fileUrl }),
        ...(status && { status }),
      };

      return await crud.update(model, id, updateData);
    } catch (error) {
      return { success: false, message: error.message };
    }
  }

  /**
   * Delete a letter
   */
  async deleteLetter(id) {
    try {
      return await crud.delete(model, id);
    } catch (error) {
      return { success: false, message: error.message };
    }
  }

  /**
   * Send a draft letter for approval
   */
  async sendForApproval(id) {
    try {
      const letter = await crud.findById(model, id);
      if (!letter.success) return letter;

      if (letter.data.status !== "DRAFT") {
        return {
          success: false,
          message: "Only draft letters can be sent for approval.",
        };
      }

      return await crud.update(model, id, {
        status: "SENT",
        issuedAt: new Date(),
      });
    } catch (error) {
      return { success: false, message: error.message };
    }
  }

  /**
   * Approve a letter
   */
  async approveLetter(id, approvedById) {
    try {
      const letter = await crud.findById(model, id);
      if (!letter.success) return letter;

      if (letter.data.status !== "SENT") {
        return {
          success: false,
          message: "Only sent letters can be approved.",
        };
      }

      return await crud.update(model, id, {
        status: "APPROVED",
        approvedById,
      });
    } catch (error) {
      return { success: false, message: error.message };
    }
  }

  /**
   * Reject a letter
   */
  async rejectLetter(id, approvedById, notes) {
    try {
      const letter = await crud.findById(model, id);
      if (!letter.success) return letter;

      if (letter.data.status !== "SENT") {
        return {
          success: false,
          message: "Only sent letters can be rejected.",
        };
      }

      return await crud.update(model, id, {
        status: "REJECTED",
        approvedById,
        notes: notes || "Letter rejected",
      });
    } catch (error) {
      return { success: false, message: error.message };
    }
  }
}

export default new LetterService();
