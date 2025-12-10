# Cloud Integration Praktikum - Modul 4

API REST terintegrasi dengan cloud services dan database.

## Endpoints

- `GET /` - Info API
- `GET /api/products` - List semua products
- `GET /api/products/:id` - Detail product
- `POST /api/products` - Tambah product
- `PUT /api/products/:id` - Update product
- `DELETE /api/products/:id` - Hapus product
- `GET /api/weather` - Data cuaca Medan
- `GET /api/hybrid` - Hybrid cloud integration
- `GET /api/dashboard` - Dashboard summary

## Setup Lokal

1. Clone repository
2. `npm install`
3. Setup database MySQL
4. Copy `.env.example` ke `.env`
5. `npm run dev`

## Deploy ke Railway

1. Push ke GitHub
2. Connect Railway ke repo
3. Add MySQL database
4. Deploy otomatis!
