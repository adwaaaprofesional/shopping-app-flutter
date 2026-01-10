const { Pool } = require('pg');

exports.handler = async (event, context) => {
  // CORS headers
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Content-Type': 'application/json',
  };

  // Handle preflight request
  if (event.httpMethod === 'OPTIONS') {
    return {
      statusCode: 200,
      headers,
      body: ''
    };
  }

  // Initialize PostgreSQL pool
  const pool = new Pool({
    connectionString: process.env.NETLIFY_DATABASE_URL,
    ssl: {
      rejectUnauthorized: false
    }
  });

  try {
    // ===== GET ALL PRODUCTS =====
    if (event.httpMethod === 'GET') {
      const query = `
        SELECT id, name, category, imagepath as "imagePath", 
               description, price, quantity, created_at as "createdAt"
        FROM products 
        ORDER BY created_at DESC
      `;
      
      const result = await pool.query(query);
      
      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({
          success: true,
          count: result.rowCount,
          data: result.rows
        })
      };
    }

    // ===== ADD NEW PRODUCT =====
    if (event.httpMethod === 'POST') {
      const product = JSON.parse(event.body);
      
      const query = `
        INSERT INTO products (name, category, imagepath, description, price, quantity)
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING id, name, category, imagepath as "imagePath", 
                  description, price, quantity, created_at as "createdAt"
      `;
      
      const values = [
        product.name,
        product.category,
        product.imagePath || product.imagepath,
        product.description || '',
        product.price,
        product.quantity || 1
      ];
      
      const result = await pool.query(query, values);
      
      return {
        statusCode: 201,
        headers,
        body: JSON.stringify({
          success: true,
          message: 'Product added successfully',
          data: result.rows[0]
        })
      };
    }

    // ===== UPDATE PRODUCT =====
    if (event.httpMethod === 'PUT') {
      const product = JSON.parse(event.body);
      const id = event.path.split('/').pop();
      
      const query = `
        UPDATE products 
        SET name = $1, category = $2, imagepath = $3, 
            description = $4, price = $5, quantity = $6
        WHERE id = $7
        RETURNING id, name, category, imagepath as "imagePath", 
                  description, price, quantity, created_at as "createdAt"
      `;
      
      const values = [
        product.name,
        product.category,
        product.imagePath || product.imagepath,
        product.description || '',
        product.price,
        product.quantity || 1,
        id
      ];
      
      const result = await pool.query(query, values);
      
      if (result.rowCount === 0) {
        return {
          statusCode: 404,
          headers,
          body: JSON.stringify({
            success: false,
            error: 'Product not found'
          })
        };
      }
      
      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({
          success: true,
          message: 'Product updated successfully',
          data: result.rows[0]
        })
      };
    }

    // ===== DELETE PRODUCT =====
    if (event.httpMethod === 'DELETE') {
      const id = event.path.split('/').pop();
      
      const query = 'DELETE FROM products WHERE id = $1 RETURNING id';
      const result = await pool.query(query, [id]);
      
      if (result.rowCount === 0) {
        return {
          statusCode: 404,
          headers,
          body: JSON.stringify({
            success: false,
            error: 'Product not found'
          })
        };
      }
      
      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({
          success: true,
          message: 'Product deleted successfully'
        })
      };
    }

    // ===== METHOD NOT ALLOWED =====
    return {
      statusCode: 405,
      headers,
      body: JSON.stringify({
        success: false,
        error: 'Method not allowed'
      })
    };

  } catch (error) {
    console.error('Database error:', error);
    
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({
        success: false,
        error: error.message
      })
    };
  } finally {
    await pool.end();
  }
};