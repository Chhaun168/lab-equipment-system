# Lab Equipment Lending System — API Contract

## Standard Error Format
All 400, 404, and 409 responses return:

```json
{
  "statusCode": 400,
  "message": ["field validation error message"],
  "error": "Bad Request"
}
```

## Resources & Validation Rules

### 1. User
- `id`: integer (auto-increment, read-only)
- `name`: string, required, 2–100 characters
- `email`: string, required, valid email format, unique
- `role`: enum (`STUDENT` | `ADMIN`), default `STUDENT`

### 2. Equipment
- `id`: integer (auto-increment, read-only)
- `name`: string, required, 2–100 characters
- `category`: string, required, 2–50 characters
- `description`: string, optional, max 500 characters
- `totalQuantity`: integer, required, min 1
- `availableQuantity`: integer, required, min 0 (must be <= totalQuantity)

### 3. Loan
- `id`: integer (auto-increment, read-only)
- `userId`: integer, required (must reference existing User)
- `equipmentId`: integer, required (must reference existing Equipment)
- `quantity`: integer, required, min 1, max 10
- `startDate`: ISO 8601 date string, required
- `endDate`: ISO 8601 date string, required (must be >= startDate)
- `reason`: string, required, 5–300 characters
- `status`: enum (`PENDING` | `APPROVED` | `REJECTED` | `RETURNED`), default `PENDING`

## Endpoints

| Method | Path | Planned Role (W08) | Request Body | Success | Errors |
|---|---|---|---|---|---|
| GET | `/users` | admin | - | `200 User[]` | `401, 403` |
| GET | `/users/:id` | owner, admin | - | `200 User` | `400, 401, 403, 404` |
| POST | `/users` | public (register) | `{ name, email, role? }` | `201 User` | `400, 409` |
| GET | `/equipment` | anyone logged in | - | `200 Equipment[]` | `401` |
| GET | `/equipment/:id` | anyone logged in | - | `200 Equipment` | `400, 401, 404` |
| POST | `/equipment` | admin | `{ name, category, description?, totalQuantity, availableQuantity }` | `201 Equipment` | `400, 401, 403` |
| PATCH | `/equipment/:id` | admin | `{ name?, category?, description?, totalQuantity?, availableQuantity? }` | `200 Equipment` | `400, 401, 403, 404` |
| DELETE | `/equipment/:id` | admin | - | `204` | `401, 403, 404` |
| GET | `/loans` | anyone logged in | - | `200 Loan[]` | `401` |
| GET | `/loans/:id` | owner, admin | - | `200 Loan` | `400, 401, 403, 404` |
| POST | `/loans` | student | `{ userId, equipmentId, quantity, startDate, endDate, reason }` | `201 Loan` | `400, 401, 404, 409` |
| PATCH | `/loans/:id/status` | admin (or owner cancel) | `{ status }` | `200 Loan` | `400, 401, 403, 404, 409` |
| DELETE | `/loans/:id` | owner (if pending), admin | - | `204` | `401, 403, 404` |