import crud from "../services/crudService.js";
import { Prisma } from "@prisma/client";

class EmployeeService {
  constructor() {
    this.model = "employee";
  }

  // 🔹 Bulk upload employees (handles validation + creation)
  async bulkUpload(employeesData) {
    if (!Array.isArray(employeesData) || employeesData.length === 0) {
      throw new Error("Request body must be a non-empty array of employees.");
    }

    const createdEmployees = [];
    const errors = [];

    for (const emp of employeesData) {
      try {
        // Validate required fields
        if (!emp.email || !emp.password || !emp.name || !emp.position) {
          throw new Error("Missing required fields for employee creation.");
        }

        // Create user
        const userRes = await crud.create("user", {
          email: emp.email,
          username: emp.username,
          password: emp.password, // ⚠️ hash before save in production
          name: emp.name,
          middle_name: emp.middle_name || "",
          officeId: emp.officeId || null,
        });
        if (!userRes.success) throw new Error(userRes.message);

        // Create employee
        const employeeRes = await crud.create("employee", {
          userId: userRes.data.id,
          officeId: emp.officeId || null,
          position: emp.position,
          hireDate: new Date(emp.hireDate || Date.now()),
          salary: emp.salary || null,
        });
        if (!employeeRes.success) throw new Error(employeeRes.message);

        createdEmployees.push(employeeRes.data);
      } catch (error) {
        errors.push({
          employee: emp,
          error:
            error instanceof Prisma.PrismaClientKnownRequestError &&
            error.code === "P2002"
              ? `Duplicate field value: ${error.meta.target.join(", ")}`
              : error.message,
        });
      }
    }

    return {
      success: errors.length === 0,
      message: `Bulk upload completed: ${createdEmployees.length} employees created, ${errors.length} failed.`,
      data: { createdEmployees, errors },
    };
  }

  // 🔹 Create single employee
  async createEmployee(data) {
    if (!data || Object.keys(data).length === 0) {
      throw new Error("Request body is empty.");
    }

    const { userId, officeId, position, hireDate, salary } = data;

    if (!userId) throw new Error("User ID is required.");
    if (!position) throw new Error("Position is required.");
    if (!hireDate) throw new Error("Hire date is required.");

    const hireDateObj = new Date(hireDate);
    if (isNaN(hireDateObj.getTime())) throw new Error("Invalid hire date format.");

    // Validate user
    const userRes = await crud.findById("user", userId);
    if (!userRes.success) throw new Error("User not found.");

    // Ensure user is not already an employee
    const existing = await crud.findAll("employee", { filters: { userId } });
    if (existing.data.length > 0) throw new Error("User is already an employee.");

    // Validate office
    if (officeId) {
      const officeRes = await crud.findById("office", officeId);
      if (!officeRes.success) throw new Error("Office not found.");
    }

    return await crud.create("employee", {
      userId,
      officeId: officeId || null,
      position,
      hireDate: hireDateObj,
      salary: salary || null,
    });
  }

  // 🔹 Get all employees (pagination + search)
  async getAllEmployees(query = {}) {
    const { page = 1, pageSize = 10, search, sortBy, sortOrder } = query;

    return await crud.findAll("employee", {
      page: Number(page),
      pageSize: Number(pageSize),
      search,
      orderBy: sortBy ? { [sortBy]: sortOrder || "asc" } : { hireDate: "desc" },
      include: {
        user: { select: { id: true, name: true, email: true, username: true } },
        office: { select: { id: true, name: true, location: true } },
      },
    });
  }

  // 🔹 Get employee by ID
  async getEmployeeById(id) {
    if (!id) throw new Error("Employee ID is required.");

    const result = await crud.findById("employee", id, {
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            username: true,
            middle_name: true,
          },
        },
        office: { select: { id: true, name: true, location: true } },
        attendance: { orderBy: { timestamp: "desc" }, take: 30 },
      },
    });

    return result.success
      ? result
      : { success: false, message: "Employee not found." };
  }

  // 🔹 Get employee by userId
  async getEmployeeByUserId(userId) {
    if (!userId) throw new Error("User ID is required.");

    const res = await crud.findAll("employee", {
      filters: { userId },
      include: {
        user: { select: { id: true, name: true, email: true, username: true } },
        office: { select: { id: true, name: true, location: true } },
      },
    });

    return res.data.length > 0
      ? { success: true, data: res.data[0] }
      : { success: false, message: "Employee not found for this user." };
  }

  // 🔹 Update employee
  async updateEmployee(id, data) {
    if (!id) throw new Error("Employee ID is required.");
    if (!data || Object.keys(data).length === 0) throw new Error("Update data is required.");

    const payload = {
      officeId: data.officeId || undefined,
      position: data.position || undefined,
      hireDate: data.hireDate ? new Date(data.hireDate) : undefined,
      salary: data.salary || undefined,
    };

    return await crud.update("employee", id, payload);
  }

  // 🔹 Delete employee
  async deleteEmployee(id) {
    if (!id) throw new Error("Employee ID is required.");
    return await crud.delete("employee", id);
  }

  // 🔹 Get employees by office
  async getEmployeesByOffice(officeId, query = {}) {
    if (!officeId) throw new Error("Office ID is required.");

    const { page = 1, pageSize = 10 } = query;

    return await crud.findAll("employee", {
      page: Number(page),
      pageSize: Number(pageSize),
      filters: { officeId },
      include: {
        user: { select: { id: true, name: true, email: true, username: true } },
        office: { select: { id: true, name: true, location: true } },
      },
      orderBy: { hireDate: "desc" },
    });
  }
}

export default new EmployeeService();
