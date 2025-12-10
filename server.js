const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');
const axios = require('axios');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Database configuration
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'praktikum_db',
  port: process.env.DB_PORT || 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
};

let pool;

// Initialize database
async function initDatabase() {
  try {
    pool = mysql.createPool(dbConfig);
    console.log('✅ Database connected successfully');
    
    // Create table if not exists
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS products (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        price DECIMAL(10,2) NOT NULL,
        stock INT DEFAULT 0,
        description TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);
    
    console.log('✅ Table products ready');
    
    // Insert sample data if empty
    const [rows] = await pool.execute('SELECT COUNT(*) as count FROM products');
    if (rows[0].count === 0) {
      await pool.execute(`
        INSERT INTO products (name, price, stock, description) VALUES
        ('Laptop Asus', 8500000, 10, 'Laptop untuk programming'),
        ('Mouse Logitech', 250000, 50, 'Mouse wireless'),
        ('Keyboard Mechanical', 750000, 25, 'RGB Mechanical Keyboard')
      `);
      console.log('✅ Sample data inserted');
    }
    
  } catch (error) {
    console.error('❌ Database error:', error.message);
  }
}

// ============================================
// ROUTES - LOCAL DATA (Database)
// ============================================

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    status: 'success',
    message: '🚀 Cloud Integration API - Modul 4 Praktikum',
    timestamp: new Date().toISOString(),
    platform: 'Railway.app',
    endpoints: {
      products: '/api/products',
      dashboard: '/api/dashboard',
      weather: '/api/weather',
      hybrid: '/api/hybrid'
    }
  });
});

// GET all products
app.get('/api/products', async (req, res) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM products ORDER BY created_at DESC');
    res.json({
      status: 'success',
      count: rows.length,
      data: rows
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

// GET single product
app.get('/api/products/:id', async (req, res) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM products WHERE id = ?', [req.params.id]);
    
    if (rows.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'Product not found'
      });
    }
    
    res.json({
      status: 'success',
      data: rows[0]
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

// POST new product
app.post('/api/products', async (req, res) => {
  try {
    const { name, price, stock, description } = req.body;
    
    if (!name || !price) {
      return res.status(400).json({
        status: 'error',
        message: 'Name and price are required'
      });
    }
    
    const [result] = await pool.execute(
      'INSERT INTO products (name, price, stock, description) VALUES (?, ?, ?, ?)',
      [name, price, stock || 0, description || '']
    );
    
    res.status(201).json({
      status: 'success',
      message: 'Product created successfully',
      data: {
        id: result.insertId,
        name,
        price,
        stock,
        description
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

// PUT update product
app.put('/api/products/:id', async (req, res) => {
  try {
    const { name, price, stock, description } = req.body;
    const [result] = await pool.execute(
      'UPDATE products SET name = ?, price = ?, stock = ?, description = ? WHERE id = ?',
      [name, price, stock, description, req.params.id]
    );
    
    if (result.affectedRows === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'Product not found'
      });
    }
    
    res.json({
      status: 'success',
      message: 'Product updated successfully'
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

// DELETE product
app.delete('/api/products/:id', async (req, res) => {
  try {
    const [result] = await pool.execute('DELETE FROM products WHERE id = ?', [req.params.id]);
    
    if (result.affectedRows === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'Product not found'
      });
    }
    
    res.json({
      status: 'success',
      message: 'Product deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

// ============================================
// ROUTES - CLOUD INTEGRATION (External APIs)
// ============================================

// Weather API Integration (Open-Meteo - GRATIS)
app.get('/api/weather', async (req, res) => {
  try {
    const response = await axios.get(
      'https://api.open-meteo.com/v1/forecast?latitude=3.5952&longitude=98.6722&current_weather=true&hourly=temperature_2m,relativehumidity_2m'
    );
    
    res.json({
      status: 'success',
      location: 'Medan, Indonesia',
      data: response.data.current_weather,
      source: 'Open-Meteo API'
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

// ============================================
// HYBRID CLOUD INTEGRATION
// Menggabungkan data lokal + cloud external
// ============================================

app.get('/api/hybrid', async (req, res) => {
  try {
    // 1. Ambil data dari database lokal
    const [products] = await pool.execute('SELECT * FROM products LIMIT 5');
    
    // 2. Ambil data cuaca dari API eksternal
    const weatherResponse = await axios.get(
      'https://api.open-meteo.com/v1/forecast?latitude=3.5952&longitude=98.6722&current_weather=true'
    );
    
    // 3. Ambil data exchange rate dari API eksternal
    const exchangeResponse = await axios.get(
      'https://api.exchangerate-api.com/v4/latest/USD'
    );
    
    // 4. Gabungkan semua data
    res.json({
      status: 'success',
      message: '✅ Hybrid Cloud Integration berhasil!',
      integration_type: 'On-Premise Database + Cloud APIs',
      data: {
        local_database: {
          source: 'Railway MySQL',
          total_products: products.length,
          products: products
        },
        external_weather: {
          source: 'Open-Meteo API',
          location: 'Medan, Indonesia',
          temperature: weatherResponse.data.current_weather.temperature + '°C',
          windspeed: weatherResponse.data.current_weather.windspeed + ' km/h'
        },
        external_currency: {
          source: 'Exchange Rate API',
          base_currency: 'USD',
          rates: {
            IDR: exchangeResponse.data.rates.IDR,
            EUR: exchangeResponse.data.rates.EUR,
            JPY: exchangeResponse.data.rates.JPY
          }
        }
      },
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

// Dashboard - Summary semua data
app.get('/api/dashboard', async (req, res) => {
  try {
    const [products] = await pool.execute('SELECT COUNT(*) as total FROM products');
    const [totalStock] = await pool.execute('SELECT SUM(stock) as total FROM products');
    const [totalValue] = await pool.execute('SELECT SUM(price * stock) as total FROM products');
    
    res.json({
      status: 'success',
      dashboard: {
        total_products: products[0].total,
        total_stock: totalStock[0].total || 0,
        total_inventory_value: 'Rp ' + (totalValue[0].total || 0).toLocaleString('id-ID'),
        last_updated: new Date().toISOString()
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    uptime: process.uptime(),
    timestamp: new Date().toISOString()
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    status: 'error',
    message: 'Endpoint not found',
    path: req.path
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    status: 'error',
    message: 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// Start server
async function startServer() {
  await initDatabase();
  
  app.listen(PORT, () => {
    console.log('='.repeat(50));
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`📍 Local: http://localhost:${PORT}`);
    console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log('='.repeat(50));
  });
}

startServer();
