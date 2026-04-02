# API Notes

Catatan endpoint API yang tersedia pada project HHV Datacenter.

## Base URL

- Local: `http://localhost:3000`
- API prefix: `/api`

## Authentication

### Token untuk HHV Records API

Endpoint `GET /api/hhv-records` dilindungi token.

Gunakan salah satu header berikut:

```http
Authorization: Bearer <HHV_API_TOKEN>
```

atau

```http
x-api-token: <HHV_API_TOKEN>
```

Token disimpan di file `.env.local` pada variable `HHV_API_TOKEN`.
Jika server Next.js sedang berjalan saat token ditambahkan atau diubah, restart server terlebih dahulu.

## Endpoint List

### 1. Health Check Database

- Method: `GET`
- URL: `/api/health/database`
- Auth: tidak menggunakan token
- Tujuan: memeriksa koneksi aplikasi ke SQL Server

Contoh request:

```bash
curl http://localhost:3000/api/health/database
```

Contoh response sukses:

```json
{
  "connected": true,
  "database": "hhv-datacenter"
}
```

### 2. HHV Records

- Method: `GET`
- URL: `/api/hhv-records`
- Auth: wajib token `HHV_API_TOKEN`
- Tujuan: mengambil data input HHV untuk Postman, integrasi, atau monitoring internal

#### Query Parameters

- `limit`: jumlah data yang diambil, default `100`, maksimum `500`
- `q`: filter pencarian berdasarkan `created_by_name` atau `record_date` format `yyyy-mm-dd`

#### Contoh Request Postman

Method:

```text
GET
```

URL:

```text
http://localhost:3000/api/hhv-records?limit=50&q=2026-04-01
```

Headers:

```http
Authorization: Bearer <HHV_API_TOKEN>
```

#### Contoh curl

```bash
curl -H "Authorization: Bearer <HHV_API_TOKEN>" "http://localhost:3000/api/hhv-records?limit=50"
```

#### Contoh Response Sukses

```json
{
  "success": true,
  "filters": {
    "q": "2026-04-01",
    "limit": 50
  },
  "meta": {
    "returned": 1,
    "requestedAt": "2026-04-01T08:00:00.000Z"
  },
  "summary": {
    "totalRecords": 10,
    "latestCreatedAt": "2026-04-01T07:55:00.000Z",
    "averageTank124hhv": 123.45,
    "averageTank35hhv": 120.11
  },
  "data": [
    {
      "id": 1,
      "recordDate": "2026-04-01",
      "recordTime": "14:30",
      "tank124hhv": 123.45,
      "tank35hhv": 120.11,
      "createdByUserId": 1,
      "createdByName": "Administrator",
      "createdAt": "2026-04-01T07:55:00.000Z"
    }
  ]
}
```

#### Response Error yang Mungkin Muncul

`401 Unauthorized`

```json
{
  "success": false,
  "error": "Unauthorized. Gunakan header Authorization: Bearer <token> atau x-api-token."
}
```

`400 Bad Request`

```json
{
  "success": false,
  "error": "Parameter limit harus berupa bilangan bulat positif."
}
```

`500 Internal Server Error`

```json
{
  "success": false,
  "error": "Failed to fetch HHV records."
}
```
