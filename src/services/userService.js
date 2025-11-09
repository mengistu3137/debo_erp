import { prisma } from "../config/database.js";
import crudService from "./crudService.js";
const CRUDService = new crudService();
const model = "user";
class UserService {
  async getUserById(userId) {
    return await CRUDService.findById(model, userId, {
      include: { roles: { include: { role: true } } },
    });
  }

  async getAllUsers() {
    return await CRUDService.findAll(model, {
      include: { roles: { include: { role: true } } },
    });
  }

  async updateUser(requester, userId, data) {
    // Prevent non-admins from updating others
    if (requester.id !== userId && !requester.roles?.includes("Admin")) {
      throw new Error("You can only update your own profile");
    }

    // Handle role updates only for admins
    if (data.roles) {
      if (!requester.roles?.includes("Admin")) {
        delete data.roles;
      } else {
        const rolesArray = Array.isArray(data.roles)
          ? data.roles
          : [data.roles];

        // Delete old roles
        await prisma.userRole.deleteMany({ where: { userId } });

        // Fetch role IDs
        const roleRecords = await prisma.role.findMany({
          where: { name: { in: rolesArray } },
        });

        // Assign new roles
        const rolePromises = roleRecords.map((role) =>
          prisma.userRole.create({ data: { userId, roleId: role.id } })
        );
        await Promise.all(rolePromises);

        delete data.roles; // Remove from update payload
      }
    }

    // Update main user record
    return await CRUDService.update(model, userId, data);
  }

  async deleteUser(userId) {
    // Delete related records
    await prisma.userRole.deleteMany({ where: { userId } });
    await prisma.attendance.deleteMany({ where: { userId } });
    await prisma.appointment.deleteMany({ where: { userId } });
    await prisma.letter.deleteMany({
      where: { OR: [{ userId }, { approvedBy: userId }] },
    });
    await prisma.employee.deleteMany({ where: { userId } });

    // Delete user
    const deletedUser = await prisma.user.delete({ where: { id: userId } });

    return {
      success: true,
      message: "User and related data deleted successfully",
      data: deletedUser,
    };
  }
}

export default new UserService();
