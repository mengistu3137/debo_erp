import { prisma } from "../config/database.js";
import { Prisma } from "@prisma/client";

export default class crudService {
  // ✅ Auto-detect searchable string fields
  getSearchableFields(model) {
    const modelMeta = Prisma.dmmf.datamodel.models.find(
      (m) => m.name.toLowerCase() === model.toLowerCase()
    );
    if (!modelMeta) return [];
    return modelMeta.fields
      .filter((f) => f.type === "String" && !f.relationName)
      .map((f) => f.name);
  }

  // ✅ Build dynamic Prisma where filters
  buildDynamicFilters(filters = {}) {
    const where = {};
    for (const [key, value] of Object.entries(filters)) {
      if (typeof value === "object" && !Array.isArray(value)) {
        where[key] = {};
        for (const [op, val] of Object.entries(value)) {
          if (["equals", "not", "in", "notIn", "lt", "lte", "gt", "gte", "contains", "startsWith", "endsWith"].includes(op)) {
            where[key][op] = val;
          }
        }
      } else {
        where[key] = value;
      }
    }
    return where;
  }

  // ✅ Parse Express query params into Prisma options
  parseQueryParams(query) {
    const {
      page = 1,
      pageSize = 10,
      search,
      sortBy,
      sortOrder = "asc",
      ...rest
    } = query;

    const filters = {};

    // 🧩 Parse filter operators: e.g., ?salary[gte]=5000&age[lte]=30
    for (const [key, value] of Object.entries(rest)) {
      if (key.includes("[")) {
        const match = key.match(/(.*)\[(.*)\]/);
        if (match) {
          const field = match[1];
          const operator = match[2];
          filters[field] = { ...(filters[field] || {}), [operator]: this.castValue(value) };
        }
      } else {
        filters[key] = this.castValue(value);
      }
    }

    return {
      page: Number(page),
      pageSize: Number(pageSize),
      search,
      orderBy: sortBy ? { [sortBy]: sortOrder.toLowerCase() === "desc" ? "desc" : "asc" } : undefined,
      filters,
    };
  }

  // ✅ Auto-type casting helper
  castValue(value) {
    if (Array.isArray(value)) return value.map((v) => this.castValue(v));
    if (value === "true") return true;
    if (value === "false") return false;
    if (!isNaN(value)) return Number(value);
    return value;
  }

  async findFirst(model, options = {}) {
    if (!model) throw new Error("Unknown model");
    return await prisma[model].findMany({ where: options });
  }
  // ✅ FIND ALL (handles pagination, search, filters, etc.)
  async findAll(model, options = {}, disablePagination = false) {
    try {
      const {
        page,
        pageSize,
        where = {},
        include,
        orderBy,
        search,
        searchFields,
        filters,
      } = options;
      const dynamicFilters = this.buildDynamicFilters(filters);
      const mergedWhere = { ...where, ...dynamicFilters };

      const effectiveSearchFields =
        searchFields?.length > 0 ? searchFields : this.getSearchableFields(model);

      let searchFilter = {};
      if (search && effectiveSearchFields.length > 0) {
        searchFilter = {
          OR: effectiveSearchFields.map((field) => ({
            [field]: { contains: search, mode: "insensitive" },
          })),
        };
      }

      const finalWhere = {
        ...mergedWhere,
        ...(searchFilter.OR ? searchFilter : {}),
      };

      if (page && pageSize) {
        const skip = disablePagination ? 0 : (Number(page) - 1) * Number(pageSize);
        const filter={
            skip,
            where: finalWhere,
            include,
            orderBy,
        }
        if (!disablePagination) filter.take = Number(pageSize);
        const [data, total] = await Promise.all([
          prisma[model].findMany(filter),
          prisma[model].count({ where: finalWhere }),
        ]);

        const totalPages = Math.ceil(total / pageSize);

        return {
          success: true,
          data,
          pagination: {
            total,
            totalPages,
            currentPage: page,
            pageSize:Number(pageSize),
          },
        };
      }

      const items = await prisma[model].findMany({
        where: finalWhere,
        include,
        orderBy,
      });

      return { success: true, data: items };
    } catch (error) {
      return { success: false, message: `Error fetching ${model}: ${error.message}` };
    }
  }

  
  // ✅ CRUD helpers
  async create(model, data) {
    try {
      const item = await prisma[model].create({ data });
      return { success: true, data: item, message: `${model} created successfully` };
    } catch (error) {
      return { success: false, message: `Error creating ${model}: ${error.message}` };
    }
  }
  async upsert(model, data, condition, updateData) {
    try {
      const item = await prisma[model].upsert({
        where: condition,
        create: data,
        update: updateData
      });
      return { success: true, data: item, message: `${model} created successfully` };
    } catch (error) {
      return { success: false, message: `Error creating ${model}: ${error.message}` };
    }

  }

  async findById(model, id, options = {}) {
    try {
      const item = await prisma[model].findUnique({ where: { id }, ...options });
      if (!item) return { success: false, message: `${model} not found` };
      return { success: true, data: item };
    } catch (error) {
      return { success: false, message: `Error fetching ${model}: ${error.message}` };
    }
  }

  async update(model, id, data) {
    try {
      const updated = await prisma[model].update({ where: { id }, data });
      return { success: true, data: updated, message: `${model} updated successfully` };
    } catch (error) {
      return { success: false, message: `Error updating ${model}: ${error.message}` };
    }
  }

  async delete(model, id) {
    try {
      await prisma[model].delete({ where: { id } });
      return { success: true, message: `${model} deleted successfully` };
    } catch (error) {
      return { success: false, message: `Error deleting ${model}: ${error.message}` };
    }
  }
}


