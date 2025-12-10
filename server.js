const express = require('express');
const cors = require('cors');
const axios = require('axios');

const app = express();
const PORT = process.env.PORT || 8080;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ============================================
// IN-MEMORY DATA STORAGE (Tidak butuh database)
// ============================================

let products = [
  { 
    id: 1, 
    name: 'Laptop Asus ROG', 
    price: 15000000, 
    stock: 10,
    description: 'Gaming laptop dengan RTX 4060',
    created_at: new Date().toISOString()
  },
  { 
    id: 2, 
    name: 'Mouse Logitech G502', 
    price: 650000, 
    stock: 50,
    description: 'Gaming mouse dengan RGB',
    created_at: new Date().toISOString()
  },
  { 
    id: 3, 
    name: 'Keyboard Mechanical', 
    price: 1200000, 
    stock: 25,
    description: 'Mechanical keyboard dengan switch blue',
    created_at: new Date().toISOString()
  },
  { 
    id: 4, 
    name: 'Monitor LG 27 inch', 
    price: 3500000, 
    stock: 15,
    description: '4K monitor untuk design',
    created_at: new Date().toISOString()
  },
  { 
    id: 5, 
    name: 'Headset SteelSeries', 
    price: 1800000, 
    stock: 30,
    description: 'Wireless gaming headset',
    created_at: new Date().toISOString()
  }
];

let nextId = 6;

// ============================================
// ROOT & INFO ENDPOINTS
// ============================================

app.get('/', (req, res) => {
  res.json({
    status: 'success',
    message: '🚀 Cloud Integration API - Modul Praktikum 4',
    author: 'Mahasiswa Praktikum',
    timestamp: new Date().toISOString(),
    platform: 'Railway.app',
    storage: 'In-Memory (No Database Required)',
    endpoints: {
      info: '/',
      health: '/health',
      products: {
        list: 'GET /api/products',
        detail: 'GET /api/products/:id',
        create: 'POST /api/products',
        update: 'PUT /api/products/:id',
        delete: 'DELETE /api/products/:id'
      },
      external_apis: {
        weather: 'GET /api/weather',
        currency: 'GET /api/currency'
      },
      hybrid: 'GET /api/hybrid',
      dashboard: 'GET /api/dashboard'
    }
  });
});

app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    uptime: Math.floor(process.uptime()) + ' seconds',
    memory: {
      used: Math.round(process.memoryUsage().heapUsed / 1024 / 1024) + ' MB',
      total: Math.round(process.memoryUsage().heapTotal / 1024 / 1024) + ' MB'
    },
    timestamp: new Date().toISOString()
  });
});

// ============================================
// PRODUCTS CRUD ENDPOINTS
// ============================================

// GET all products
app.get('/api/products', (req, res) => {
  res.json({
    status: 'success',
    storage_type: 'in-memory',
    total: products.length,
    data: products
  });
});

// GET single product by ID
app.get('/api/products/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const product = products.find(p => p.id === id);
  
  if (!product) {
    return res.status(404).json({
      status: 'error',
      message: `Product with ID ${id} not found`
    });
  }
  
  res.json({
    status: 'success',
    data: product
  });
});

// POST create new product
app.post('/api/products', (req, res) => {
  const { name, price, stock, description } = req.body;
  
  // Validation
  if (!name || !price) {
    return res.status(400).json({
      status: 'error',
      message: 'Name and price are required fields'
    });
  }
  
  if (typeof price !== 'number' || price <= 0) {
    return res.status(400).json({
      status: 'error',
      message: 'Price must be a positive number'
    });
  }
  
  const newProduct = {
    id: nextId++,
    name,
    price,
    stock: stock || 0,
    description: description || '',
    created_at: new Date().toISOString()
  };
  
  products.push(newProduct);
  
  res.status(201).json({
    status: 'success',
    message: 'Product created successfully',
    data: newProduct
  });
});

// PUT update product
app.put('/api/products/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = products.findIndex(p => p.id === id);
  
  if (index === -1) {
    return res.status(404).json({
      status: 'error',
      message: `Product with ID ${id} not found`
    });
  }
  
  const { name, price, stock, description } = req.body;
  
  // Update product
  products[index] = {
    ...products[index],
    name: name || products[index].name,
    price: price || products[index].price,
    stock: stock !== undefined ? stock : products[index].stock,
    description: description || products[index].description,
    updated_at: new Date().toISOString()
  };
  
  res.json({
    status: 'success',
    message: 'Product updated successfully',
    data: products[index]
  });
});

// DELETE product
app.delete('/api/products/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = products.findIndex(p => p.id === id);
  
  if (index === -1) {
    return res.status(404).json({
      status: 'error',
      message: `Product with ID ${id} not found`
    });
  }
  
  const deletedProduct = products.splice(index, 1)[0];
  
  res.json({
    status: 'success',
    message: 'Product deleted successfully',
    data: deletedProduct
  });
});

// ============================================
// EXTERNAL CLOUD APIs INTEGRATION
// ============================================

// Weather API - Open Meteo (Free)
app.get('/api/weather', async (req, res) => {
  try {
    const response = await axios.get(
      'https://api.open-meteo.com/v1/forecast?latitude=3.5952&longitude=98.6722&current_weather=true&hourly=temperature_2m,relativehumidity_2m,windspeed_10m'
    );
    
    const weather = response.data.current_weather;
    
    res.json({
      status: 'success',
      location: {
        city: 'Medan',
        country: 'Indonesia',
        latitude: 3.5952,
        longitude: 98.6722
      },
      current_weather: {
        temperature: weather.temperature + '°C',
        windspeed: weather.windspeed + ' km/h',
        winddirection: weather.winddirection + '°',
        weathercode: weather.weathercode,
        time: weather.time
      },
      api_source: 'Open-Meteo API (Free)',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch weather data',
      error: error.message
    });
  }
});

// Currency Exchange API (Free)
app.get('/api/currency', async (req, res) => {
  try {
    const response = await axios.get('https://api.exchangerate-api.com/v4/latest/USD');
    
    res.json({
      status: 'success',
      base_currency: 'USD',
      rates: {
        IDR: response.data.rates.IDR,
        EUR: response.data.rates.EUR,
        JPY: response.data.rates.JPY,
        GBP: response.data.rates.GBP,
        SGD: response.data.rates.SGD,
        MYR: response.data.rates.MYR
      },
      last_updated: response.data.date,
      api_source: 'Exchange Rate API (Free)',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch currency data',
      error: error.message
    });
  }
});

// ============================================
// HYBRID CLOUD INTEGRATION
// Menggabungkan Local Data + External APIs
// ============================================

app.get('/api/hybrid', async (req, res) => {
  try {
    // 1. Local data dari in-memory storage
    const localProducts = products.slice(0, 5);
    
    // 2. External API - Weather
    const weatherResponse = await axios.get(
      'https://api.open-meteo.com/v1/forecast?latitude=3.5952&longitude=98.6722&current_weather=true'
    );
    
    // 3. External API - Currency
    const currencyResponse = await axios.get(
      'https://api.exchangerate-api.com/v4/latest/USD'
    );
    
    // 4. Gabungkan semua data
    res.json({
      status: 'success',
      message: '✅ Hybrid Cloud Integration Berhasil!',
      description: 'Menggabungkan data lokal (in-memory) dengan Cloud APIs eksternal',
      integration_type: 'Hybrid Cloud Architecture',
      data: {
        local_storage: {
          source: 'Railway In-Memory Storage',
          type: 'Local Data',
          total_products: localProducts.length,
          products: localProducts
        },
        external_weather_api: {
          source: 'Open-Meteo Cloud API',
          type: 'External Cloud Service',
          location: 'Medan, Indonesia',
          temperature: weatherResponse.data.current_weather.temperature + '°C',
          windspeed: weatherResponse.data.current_weather.windspeed + ' km/h',
          time: weatherResponse.data.current_weather.time
        },
        external_currency_api: {
          source: 'Exchange Rate Cloud API',
          type: 'External Cloud Service',
          base: 'USD',
          rates: {
            IDR: currencyResponse.data.rates.IDR,
            EUR: currencyResponse.data.rates.EUR,
            JPY: currencyResponse.data.rates.JPY,
            SGD: currencyResponse.data.rates.SGD
          }
        }
      },
      architecture: {
        local: 'Railway Cloud Platform (In-Memory Storage)',
        external_1: 'Open-Meteo API',
        external_2: 'Exchange Rate API',
        integration: 'REST API Hybrid Cloud'
      },
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Hybrid integration failed',
      error: error.message
    });
  }
});

// ============================================
// DASHBOARD - Summary Statistics
// ============================================

app.get('/api/dashboard', (req, res) => {
  const totalProducts = products.length;
  const totalStock = products.reduce((sum, p) => sum + p.stock, 0);
  const totalValue = products.reduce((sum, p) => sum + (p.price * p.stock), 0);
  const avgPrice = products.length > 0 
    ? products.reduce((sum, p) => sum + p.price, 0) / products.length 
    : 0;
  
  res.json({
    status: 'success',
    dashboard: {
      inventory: {
        total_products: totalProducts,
        total_stock_units: totalStock,
        total_inventory_value: 'Rp ' + totalValue.toLocaleString('id-ID'),
        average_price: 'Rp ' + Math.round(avgPrice).toLocaleString('id-ID')
      },
      top_products: products
        .sort((a, b) => (b.price * b.stock) - (a.price * a.stock))
        .slice(0, 3)
        .map(p => ({
          name: p.name,
          value: 'Rp ' + (p.price * p.stock).toLocaleString('id-ID')
        })),
      storage_info: {
        type: 'In-Memory Storage',
        platform: 'Railway Cloud',
        persistent: false,
        note: 'Data akan reset setiap redeploy'
      }
    },
    timestamp: new Date().toISOString()
  });
});

// ============================================
// ERROR HANDLERS
// ============================================

// 404 Handler
app.use((req, res) => {
  res.status(404).json({
    status: 'error',
    message: 'Endpoint not found',
    path: req.path,
    available_endpoints: '/'
  });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({
    status: 'error',
    message: 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// ============================================
// START SERVER
// ============================================

app.listen(PORT, () => {
  console.log('='.repeat(60));
  console.log('🚀 CLOUD INTEGRATION API - MODUL PRAKTIKUM 4');
  console.log('='.repeat(60));
  console.log(`📡 Server running on port: ${PORT}`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`💾 Storage: In-Memory (No Database)`);
  console.log(`🔗 Platform: Railway.app`);
  console.log('='.repeat(60));
  console.log('📍 Endpoints:');
  console.log('   - GET  /');
  console.log('   - GET  /api/products');
  console.log('   - POST /api/products');
  console.log('   - GET  /api/weather');
  console.log('   - GET  /api/hybrid');
  console.log('='.repeat(60));
});
