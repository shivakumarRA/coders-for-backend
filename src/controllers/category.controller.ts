import { Response } from 'express';
import pool from '../config/database';
import { CreateCategoryDto, UpdateCategoryDto } from '../types';

export const createCategory = async (
  req: { body: CreateCategoryDto },
  res: Response
): Promise<void> => {
  const client = await pool.connect();
  
  try {
    const { name } = req.body;

    if (!name || name.trim() === '') {
      res.status(400).json({
        success: false,
        message: 'Category name is required',
      });
      return;
    }

    const result = await client.query(
      'INSERT INTO categories (name) VALUES ($1) RETURNING *',
      [name.trim()]
    );

    res.status(201).json({
      success: true,
      message: 'Category created successfully',
      data: result.rows[0],
    });
  } catch (error: any) {
    if (error.code === '23505') { // Unique violation
      res.status(409).json({
        success: false,
        message: 'Category with this name already exists',
      });
      return;
    }
    res.status(500).json({
      success: false,
      message: 'Failed to create category',
      error: error.message,
    });
  } finally {
    client.release();
  }
};

export const getAllCategories = async (
  _req: any,
  res: Response
): Promise<void> => {
  const client = await pool.connect();
  
  try {
    const result = await client.query(`
      SELECT 
        c.*,
        COUNT(s.id) as service_count
      FROM categories c
      LEFT JOIN services s ON s."categoryId" = c.id
      GROUP BY c.id
      ORDER BY c."createdAt" DESC
    `);

    const categories = result.rows.map((row) => ({
      id: row.id,
      name: row.name,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
      _count: {
        services: parseInt(row.service_count, 10),
      },
    }));

    res.status(200).json({
      success: true,
      message: 'Categories retrieved successfully',
      data: categories,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve categories',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  } finally {
    client.release();
  }
};

export const updateCategory = async (
  req: { params: { categoryId: string }; body: UpdateCategoryDto },
  res: Response
): Promise<void> => {
  const client = await pool.connect();
  
  try {
    const { categoryId } = req.params;
    const { name } = req.body;

    if (!name || name.trim() === '') {
      res.status(400).json({
        success: false,
        message: 'Category name is required',
      });
      return;
    }

    const result = await client.query(
      'UPDATE categories SET name = $1 WHERE id = $2 RETURNING *',
      [name.trim(), categoryId]
    );

    if (result.rows.length === 0) {
      res.status(404).json({
        success: false,
        message: 'Category not found',
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: 'Category updated successfully',
      data: result.rows[0],
    });
  } catch (error: any) {
    if (error.code === '23505') { // Unique violation
      res.status(409).json({
        success: false,
        message: 'Category with this name already exists',
      });
      return;
    }
    res.status(500).json({
      success: false,
      message: 'Failed to update category',
      error: error.message,
    });
  } finally {
    client.release();
  }
};

export const deleteCategory = async (
  req: { params: { categoryId: string } },
  res: Response
): Promise<void> => {
  const client = await pool.connect();
  
  try {
    const { categoryId } = req.params;

    // Check if category exists and has services
    const categoryResult = await client.query(
      'SELECT id FROM categories WHERE id = $1',
      [categoryId]
    );

    if (categoryResult.rows.length === 0) {
      res.status(404).json({
        success: false,
        message: 'Category not found',
      });
      return;
    }

    const serviceCountResult = await client.query(
      'SELECT COUNT(*) as count FROM services WHERE "categoryId" = $1',
      [categoryId]
    );

    const serviceCount = parseInt(serviceCountResult.rows[0].count, 10);

    if (serviceCount > 0) {
      res.status(400).json({
        success: false,
        message: 'Cannot delete category with existing services',
      });
      return;
    }

    await client.query('DELETE FROM categories WHERE id = $1', [categoryId]);

    res.status(200).json({
      success: true,
      message: 'Category deleted successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to delete category',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  } finally {
    client.release();
  }
};
