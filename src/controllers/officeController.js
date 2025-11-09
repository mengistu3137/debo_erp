import { prisma } from "../config/database.js";
import crudService from "../services/crudService.js";

const CRUDService=new crudService()
const model = "office";

export const createOffice = async (req, res) => {
  try {
    const { name, parentId, logo, leaderId, stamp, location } = req.body;

    if (!name) {
      return res.status(400).json({ success: false, message: "Office name is required." });
    }

    // Prepare the data for Prisma
    const data = {
      name,
      logo: logo || null,
      stamp: stamp || null,
      location: location || null,
      leader: leaderId ? { connect: { id: leaderId } } : undefined,
      parent: parentId ? { connect: { id: parentId } } : undefined,
    };

    // Create the office record
    const result = await CRUDService.create("office", data);

    if (!result.success) {
      return res.status(400).json(result);
    }

    const createdOffice = result.data;

    // 🔄 Optional: Update parent's children (not always needed since parentId handles relation)
    // Prisma already knows parent/child through parentId, but you can ensure consistency
    if (parentId) {
      await CRUDService.update("office", parentId, {
        children: {
          connect: { id: createdOffice.id },
        },
      });
    }

    // 🧩 Return with nested parent info
    const populatedOffice = await CRUDService.findById("office", createdOffice.id, {
      include: {
        parent: { select: { id: true, name: true } },
        leader: { select: { id: true, name: true } },
        children: { select: { id: true, name: true } },
      },
    });

    return res.status(201).json({
      success: true,
      message: "Office created successfully",
      data: populatedOffice.data,
    });
  } catch (error) {
    console.error("Error creating office:", error);
    res.status(500).json({
      success: false,
      message: `Internal Server Error: ${error.message}`,
    });
  }
};


export const getOffices = async (req, res) => {
  try {
    const offices = await prisma.office.findMany({
      include: {
        parent: true,
        children: true,
        leader: true,
      },
    });
    res.status(200).json({ success: true, data: offices });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getOfficeById = async (req, res) => {
  try {
    const office = await prisma.office.findUnique({
      where: { id: req.params.id },
      include: {
        parent: true,
        children: true,
        leader: true,
      },
    });
    if (!office) return res.status(404).json({ success: false, message: "Office not found" });
    res.status(200).json({ success: true, data: office });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};


export const updateOffice = async (req, res) => {
  try {
    const { name, parentId, logo, leaderId, stamp, location } = req.body;
    const officeId = req.params.id;

    if (!officeId) {
      return res.status(400).json({ success: false, message: "Office ID is required." });
    }

    // Prepare update data safely
    const data = {};

    if (name !== undefined) data.name = name;
    if (logo !== undefined) data.logo = logo;
    if (stamp !== undefined) data.stamp = stamp;
    if (location !== undefined) data.location = location;

    if (leaderId !== undefined) {
      data.leader = leaderId
        ? { connect: { id: leaderId } }
        : { disconnect: true };
    }

    if (parentId !== undefined) {
      data.parent = parentId
        ? { connect: { id: parentId } }
        : { disconnect: true };
    }

    // Update office
    const result = await CRUDService.update("office", officeId, data);

    if (!result.success) {
      return res.status(400).json(result);
    }

    // Optionally refetch the office with its relations for a clean response
    const updatedOffice = await CRUDService.findById("office", officeId, {
      include: {
        parent: { select: { id: true, name: true } },
        leader: { select: { id: true, name: true } },
        children: { select: { id: true, name: true } },
      },
    });

    res.status(200).json({
      success: true,
      message: "Office updated successfully",
      data: updatedOffice.data,
    });
  } catch (error) {
    console.error("Error updating office:", error);
    res.status(500).json({
      success: false,
      message: `Internal Server Error: ${error.message}`,
    });
  }
};


export const deleteOffice = async (req, res) => {
  const result = await CRUDService.delete(model, req.params.id);
  res.status(result.success ? 200 : 400).json(result);
};
