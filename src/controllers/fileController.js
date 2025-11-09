import {
  uploadSingle,
  uploadMultiple,
  getFileUrl,
  deleteFile,
  FILE_TYPES,
  validateFileType,
  getFilePathFromUrl,
} from "../middleware/upload.middleware.js";
import fs from "fs";

export class FileController {
  // Upload single file
  static uploadSingle = (req, res) => {
    uploadSingle("file")(req, res, (err) => {
      if (err) {
        return res.status(400).json({
          success: false,
          message: err.message,
        });
      }

      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: "No file uploaded",
        });
      }

      const fileUrl = getFileUrl(req.file);

      res.status(200).json({
        success: true,
        message: "File uploaded successfully",
        data: {
          url: fileUrl,
          filename: req.file.filename,
          originalName: req.file.originalname,
          size: req.file.size,
          mimetype: req.file.mimetype,
          type: req.fileType,
        },
      });
    });
  };

  // Upload multiple files
  static uploadMultiple = (req, res) => {
    uploadMultiple("files", 10)(req, res, (err) => {
      if (err) {
        return res.status(400).json({
          success: false,
          message: err.message,
        });
      }

      if (!req.files || req.files.length === 0) {
        return res.status(400).json({
          success: false,
          message: "No files uploaded",
        });
      }

      const files = req.files.map((file) => ({
        url: getFileUrl(file),
        filename: file.filename,
        originalName: file.originalname,
        size: file.size,
        mimetype: file.mimetype,
        type: req.fileType,
      }));

      res.status(200).json({
        success: true,
        message: `${files.length} files uploaded successfully`,
        data: files,
      });
    });
  };

  // Update file (delete old and upload new)
  static updateFile = async (req, res) => {
    uploadSingle("file")(req, res, async (err) => {
      if (err) {
        return res.status(400).json({
          success: false,
          message: err.message,
        });
      }

      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: "No file uploaded",
        });
      }

      try {
        const { oldFileUrl } = req.body;

        // Delete old file if provided
        if (oldFileUrl && oldFileUrl !== "null" && oldFileUrl !== "undefined") {
          await deleteFile(oldFileUrl);
        }

        const fileUrl = getFileUrl(req.file);

        res.status(200).json({
          success: true,
          message: "File updated successfully",
          data: {
            url: fileUrl,
            filename: req.file.filename,
            originalName: req.file.originalname,
            size: req.file.size,
            mimetype: req.file.mimetype,
            type: req.fileType,
            oldFileUrl: oldFileUrl || null,
          },
        });
      } catch (error) {
        // console.error("Error updating file:", error);
        res.status(500).json({
          success: false,
          message: "Error updating file",
          error:
            process.env.NODE_ENV === "development" ? error.message : undefined,
        });
      }
    });
  };

  // Delete file by URL
  static deleteFile = async (req, res) => {
    try {
      const { fileUrl } = req.body;

      if (!fileUrl) {
        return res.status(400).json({
          success: false,
          message: "File URL is required",
        });
      }

      // Validate file type from URL
      const filename = fileUrl.split("/").pop();
      if (!validateFileType(filename)) {
        return res.status(400).json({
          success: false,
          message: "Invalid file type",
        });
      }

      const deleted = await deleteFile(fileUrl);

      if (deleted) {
        res.status(200).json({
          success: true,
          message: "File deleted successfully",
          data: { fileUrl },
        });
      } else {
        res.status(404).json({
          success: false,
          message: "File not found or already deleted",
        });
      }
    } catch (error) {
      // console.error("Error deleting file:", error);
      res.status(500).json({
        success: false,
        message: "Error deleting file",
        error:
          process.env.NODE_ENV === "development" ? error.message : undefined,
      });
    }
  };

  // Bulk delete files
  static bulkDeleteFiles = async (req, res) => {
    try {
      const { fileUrls } = req.body;

      if (!fileUrls || !Array.isArray(fileUrls) || fileUrls.length === 0) {
        return res.status(400).json({
          success: false,
          message: "Array of file URLs is required",
        });
      }

      // Validate all file types first
      for (const fileUrl of fileUrls) {
        const filename = fileUrl.split("/").pop();
        if (!validateFileType(filename)) {
          return res.status(400).json({
            success: false,
            message: `Invalid file type in URL: ${fileUrl}`,
          });
        }
      }

      const results = await Promise.all(
        fileUrls.map(async (fileUrl) => {
          try {
            const deleted = await deleteFile(fileUrl);
            return {
              fileUrl,
              success: deleted,
              error: deleted ? null : "File not found",
            };
          } catch (error) {
            return {
              fileUrl,
              success: false,
              error: error.message,
            };
          }
        })
      );

      const successful = results.filter((r) => r.success);
      const failed = results.filter((r) => !r.success);

      res.status(200).json({
        success: true,
        message: `Bulk delete completed: ${successful.length} successful, ${failed.length} failed`,
        data: {
          successful,
          failed,
        },
      });
    } catch (error) {
      // console.error("Error in bulk delete:", error);
      res.status(500).json({
        success: false,
        message: "Error in bulk delete",
        error:
          process.env.NODE_ENV === "development" ? error.message : undefined,
      });
    }
  };

  // Get supported file types
  static getSupportedTypes = (req, res) => {
    const typesInfo = Object.entries(FILE_TYPES).map(([type, config]) => ({
      type,
      extensions: config.extensions,
      maxSize: config.maxSize,
      maxSizeMB: Math.round(config.maxSize / (1024 * 1024)),
    }));

    res.status(200).json({
      success: true,
      data: typesInfo,
    });
  };

  // Check if file exists
  static checkFileExists = async (req, res) => {
    try {
      const { fileUrl } = req.query;

      if (!fileUrl) {
        return res.status(400).json({
          success: false,
          message: "File URL is required",
        });
      }

      const filePath = getFilePathFromUrl(fileUrl);
      const exists = filePath && fs.existsSync(filePath);

      res.status(200).json({
        success: true,
        data: { exists },
      });
    } catch (error) {
      // console.error("Error checking file:", error);
      res.status(500).json({
        success: false,
        message: "Error checking file",
        error:
          process.env.NODE_ENV === "development" ? error.message : undefined,
      });
    }
  };
}
