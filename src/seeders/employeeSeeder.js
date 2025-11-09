import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import crypto from "crypto";

const prisma = new PrismaClient();

async function employeeSeeder() {
  try {
    console.log("🚀 Starting employee and manager seeding...");

    // --- 1. Ensure required roles exist ---
    const managerRole = await prisma.role.findUnique({
      where: { name: "Manager" },
    });
    const employeeRole = await prisma.role.findUnique({
      where: { name: "Employee" },
    });

    if (!managerRole || !employeeRole) {
      throw new Error(
        "❌ 'Manager' or 'Employee' role not found. Run role and permission seeders first."
      );
    }
    console.log("✅ Found required roles: Manager, Employee.");

    // --- 2. Create or find sample offices ---
    let headOffice = await prisma.office.findFirst({
      where: { name: "Head Office" },
    });

    if (!headOffice) {
      headOffice = await prisma.office.create({
        data: { 
          name: "Head Office", 
          location: "Addis Ababa" 
        },
      });
    }

    let branchOffice = await prisma.office.findFirst({
      where: { name: "Branch Office" },
    });

    if (!branchOffice) {
      branchOffice = await prisma.office.create({
        data: {
          name: "Branch Office",
          location: "Dire Dawa",
          parentId: headOffice.id,
        },
      });
    }
    console.log("✅ Ensured sample offices exist.");

    // --- 3. Create Users and Link Roles ---
    const hashedPassword = await bcrypt.hash("password123", 10);

    const usersToCreate = [
      {
        email: "manager@debo.com",
        username: "manager",
        name: "Robert",
        middle_name: "Johnson",
        roleId: managerRole.id,
        officeId: headOffice.id,
        position: "Manager",
      },
      {
        email: "employee1@debo.com",
        username: "employee1",
        name: "John",
        middle_name: "Doe",
        roleId: employeeRole.id,
        officeId: branchOffice.id,
        position: "Software Developer",
      },
      {
        email: "employee2@debo.com",
        username: "employee2",
        name: "Jane",
        middle_name: "Smith",
        roleId: employeeRole.id,
        officeId: branchOffice.id,
        position: "QA Engineer",
      },
    ];

    for (const userData of usersToCreate) {
      // Check if user already exists
      let user = await prisma.user.findUnique({
        where: { email: userData.email },
      });

      if (!user) {
        // Create new user
        user = await prisma.user.create({
          data: {
            email: userData.email,
            username: userData.username,
            password: hashedPassword,
            name: userData.name,
            middle_name: userData.middle_name,
          },
        });
      }

      // Check and create user role relationship
      const existingUserRole = await prisma.userRole.findUnique({
        where: { 
          userId_roleId: { 
            userId: user.id, 
            roleId: userData.roleId 
          } 
        },
      });

      if (!existingUserRole) {
        await prisma.userRole.create({
          data: { 
            userId: user.id, 
            roleId: userData.roleId 
          },
        });
      }

      // Check and create employee record
      const existingEmployee = await prisma.employee.findUnique({
        where: { userId: user.id },
      });

      if (!existingEmployee) {
        await prisma.employee.create({
          data: {
            // userId: user.id,
            // officeId: userData.officeId,
            // position: userData.position,
            hireDate: new Date("2023-01-15"),
            name:"Admin",
            middle_name: "User",
            last_name: "AdminUser",
            gender: "MALE",
            phone: "+251910101010",
            birthDate: new Date("01-01-1993"),
            placeOfBirth: "Jimma",
            maritusStatus: "Single",
        emergencyPerson:"Admin Support",
        emergencyContact:"+25910101010", 
        emergencyRelation:"BROTHER",    
        //     deviceHash: crypto  
        //       .createHash("sha256")
        //       .update(userData.email)
        //       .digest("hex")
        //       .substring(0, 16),
          },
        });
      }
    }

    console.log(
      "✅ Seeded Manager and Employee users, linked roles, and created employee records."
    );
    console.log("🎉 Employee seeder completed successfully!");
  } catch (error) {
    console.error("❌ Employee seeder error:", error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

employeeSeeder();