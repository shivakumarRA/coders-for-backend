import { Response } from 'express';
import pool from '../config/database';
import { CreateServiceDto, UpdateServiceDto } from '../types';

export const createService = async (
  req: { params: { categoryId: string }; body: CreateServiceDto },
  res: Response
): Promise<void> => {
  const client = await pool.connect();
  
  try {
    const { categoryId } = req.params;
    const { name, type, priceOptions } = req.body;

    if (!name || name.trim() === '') {
      res.status(400).json({
        success: false,
        message: 'Service name is required',
      });
      return;
    }

    if (!type || !['Normal', 'VIP'].includes(type)) {
      res.status(400).json({
        success: false,
        message: 'Service type must be either Normal or VIP',
      });
      return;
    }

    // Check if category exists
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

    await client.query('BEGIN');

    try {
      // Create service
      const serviceResult = await client.query(
        'INSERT INTO services ("categoryId", name, type) VALUES ($1, $2, $3) RETURNING *',
        [categoryId, name.trim(), type]
      );

      const service = serviceResult.rows[0];

      // Create price options if provided
      if (priceOptions && priceOptions.length > 0) {
        for (const option of priceOptions) {
          await client.query(
            'INSERT INTO service_price_options ("serviceId", duration, price, type) VALUES ($1, $2, $3, $4)',
            [service.id, option.duration, option.price, option.type]
          );
        }

        // Fetch service with price options
        const priceOptionsResult = await client.query(
          'SELECT * FROM service_price_options WHERE "serviceId" = $1 ORDER BY "createdAt" ASC',
          [service.id]
        );

        service.priceOptions = priceOptionsResult.rows;
      } else {
        service.priceOptions = [];
      }

      await client.query('COMMIT');

      res.status(201).json({
        success: true,
        message: 'Service created successfully',
        data: service,
      });
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to create service',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  } finally {
    client.release();
  }
};

export const getServicesByCategory = async (
  req: { params: { categoryId: string } },
  res: Response
): Promise<void> => {
  const client = await pool.connect();
  
  try {
    const { categoryId } = req.params;

    // Check if category exists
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

    // Get all services with their price options
    const servicesResult = await client.query(
      'SELECT * FROM services WHERE "categoryId" = $1 ORDER BY "createdAt" DESC',
      [categoryId]
    );

    const services = await Promise.all(
      servicesResult.rows.map(async (service) => {
        const priceOptionsResult = await client.query(
          'SELECT * FROM service_price_options WHERE "serviceId" = $1 ORDER BY "createdAt" ASC',
          [service.id]
        );

        return {
          ...service,
          priceOptions: priceOptionsResult.rows,
        };
      })
    );

    res.status(200).json({
      success: true,
      message: 'Services retrieved successfully',
      data: services,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve services',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  } finally {
    client.release();
  }
};

export const updateService = async (
  req: {
    params: { categoryId: string; serviceId: string };
    body: UpdateServiceDto;
  },
  res: Response
): Promise<void> => {
  const client = await pool.connect();
  
  try {
    const { categoryId, serviceId } = req.params;
    const { name, type, priceOptions } = req.body;

    // Check if service exists and belongs to category
    const serviceResult = await client.query(
      'SELECT * FROM services WHERE id = $1 AND "categoryId" = $2',
      [serviceId, categoryId]
    );

    if (serviceResult.rows.length === 0) {
      res.status(404).json({
        success: false,
        message: 'Service not found in this category',
      });
      return;
    }

    if (type !== undefined && !['Normal', 'VIP'].includes(type)) {
      res.status(400).json({
        success: false,
        message: 'Service type must be either Normal or VIP',
      });
      return;
    }

    await client.query('BEGIN');

    try {
      // Update service fields
      const updateFields: string[] = [];
      const updateValues: any[] = [];
      let paramIndex = 1;

      if (name !== undefined) {
        updateFields.push(`name = $${paramIndex++}`);
        updateValues.push(name.trim());
      }

      if (type !== undefined) {
        updateFields.push(`type = $${paramIndex++}`);
        updateValues.push(type);
      }

      if (updateFields.length > 0) {
        updateValues.push(serviceId);
        await client.query(
          `UPDATE services SET ${updateFields.join(', ')} WHERE id = $${paramIndex}`,
          updateValues
        );
      }

      // Handle price options update
      if (priceOptions !== undefined) {
        // Delete existing price options
        await client.query(
          'DELETE FROM service_price_options WHERE "serviceId" = $1',
          [serviceId]
        );

        // Create new price options if provided
        if (priceOptions.length > 0) {
          for (const option of priceOptions) {
            await client.query(
              'INSERT INTO service_price_options ("serviceId", duration, price, type) VALUES ($1, $2, $3, $4)',
              [serviceId, option.duration, option.price, option.type]
            );
          }
        }
      }

      // Fetch updated service with price options
      const updatedServiceResult = await client.query(
        'SELECT * FROM services WHERE id = $1',
        [serviceId]
      );

      const priceOptionsResult = await client.query(
        'SELECT * FROM service_price_options WHERE "serviceId" = $1 ORDER BY "createdAt" ASC',
        [serviceId]
      );

      const updatedService = {
        ...updatedServiceResult.rows[0],
        priceOptions: priceOptionsResult.rows,
      };

      await client.query('COMMIT');

      res.status(200).json({
        success: true,
        message: 'Service updated successfully',
        data: updatedService,
      });
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to update service',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  } finally {
    client.release();
  }
};

export const deleteService = async (
  req: { params: { categoryId: string; serviceId: string } },
  res: Response
): Promise<void> => {
  const client = await pool.connect();
  
  try {
    const { categoryId, serviceId } = req.params;

    // Check if service exists and belongs to category
    const serviceResult = await client.query(
      'SELECT id FROM services WHERE id = $1 AND "categoryId" = $2',
      [serviceId, categoryId]
    );

    if (serviceResult.rows.length === 0) {
      res.status(404).json({
        success: false,
        message: 'Service not found in this category',
      });
      return;
    }

    // Delete service (cascade will delete price options)
    await client.query('DELETE FROM services WHERE id = $1', [serviceId]);

    res.status(200).json({
      success: true,
      message: 'Service deleted successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to delete service',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  } finally {
    client.release();
  }
};
