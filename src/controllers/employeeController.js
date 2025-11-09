import employeeService from "../services/employeeService.js";

class EmployeeController {
  // 🔹 Bulk upload employees
  async bulkUpload(req, res) {
    try {
      const result = await employeeService.bulkUpload(req.body);
      const statusCode = result.success
        ? 201
        : result.data?.createdEmployees?.length > 0
        ? 207
        : 400;
      res.status(statusCode).json(result);
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  }

  // 🔹 Create employee
  async createEmployee(req, res) {
    try {
      const result = await employeeService.createEmployee(req.body);
      res.status(201).json(result);
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  }

  async getAllEmployees(req, res) {
    try {
      const result = await employeeService.getAllEmployees(req.query);
      res.status(200).json(result);
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  async getEmployeeById(req, res) {
    try {
      const result = await employeeService.getEmployeeById(req.params.id);
      const statusCode = result.success ? 200 : 404;
      res.status(statusCode).json(result);
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  async getEmployeeByUserId(req, res) {
    try {
      const result = await employeeService.getEmployeeByUserId(req.params.userId);
      const statusCode = result.success ? 200 : 404;
      res.status(statusCode).json(result);
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  // 🔹 Update employee
  async updateEmployee(req, res) {
    try {
      const result = await employeeService.updateEmployee(req.params.id, req.body);
      const statusCode = result.success ? 200 : 400;
      res.status(statusCode).json(result);
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  }

  // 🔹 Delete employee
  async deleteEmployee(req, res) {
    try {
      const result = await employeeService.deleteEmployee(req.params.id);
      const statusCode = result.success ? 200 : 404;
      res.status(statusCode).json(result);
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  // 🔹 Get employees by office
  async getEmployeesByOffice(req, res) {
    try {
      const result = await employeeService.getEmployeesByOffice(
        req.params.officeId,
        req.query
      );
      const statusCode = result.success ? 200 : 404;
      res.status(statusCode).json(result);
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }
}

export default new EmployeeController();
