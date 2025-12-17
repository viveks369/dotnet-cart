# 🛒 POS Cart API – Backend (C# Source)

A minimal, in-memory **Point-of-Sale (POS) cart system** built with **ASP.NET Core 10**.  
Contains only essential C# files—no database, no external dependencies.

---

## 📁 Core Source Files

```
Program.cs
Controllers/
 └── CartController.cs
Models/
 ├── CartItem.cs
 └── CartState.cs
```

> All business logic is contained in these 4 files.

---

### 🔹 `Program.cs`
- **Application entry point**
- Registers `CartState` as a **singleton service** (in-memory cart)
- Enables minimal API endpoints (no controllers needed—but we use one for clarity)
- Configures no extra middleware (keeps it lean)

---

### 🔹 `Controllers/CartController.cs`
- **REST API for cart operations** under `/api/cart`
- Endpoints:
  - `GET /` → Get cart + summary
  - `POST /add` → Add product
  - `PUT /update` → Update quantity
  - `DELETE /remove/{name}` → Remove item
  - `POST /discount` → Apply flat discount (USD)
  - `POST /clear` → Empty cart
  - `POST /bill` → Generate immutable bill snapshot

> Uses `[ApiController]` and model binding for clean JSON handling.

---

- **Singleton state holder** for the entire cart
- Thread-safe via `lock(_lock)`
- Auto-calculates:
  - Total items
  - Subtotal (`Σ price × qty`)
  - Final total (`subtotal - discount`, ≥ 0)

---

## 🚀 How to Run

1. Install [.NET 10 SDK](https://dotnet.microsoft.com/download/dotnet/10.0)
2. In project root (where `backend.csproj` is):
   ```bash
   dotnet run
   ```
3. API starts at:
   - `https://localhost:7051`
   - `http://localhost:5108`

> No database, no setup—just code and run.

---

## ✅ Assignment Requirements Covered

| Requirement              | Implemented In          |
|--------------------------|-------------------------|
| Add product (name, price, qty) | `CartController.Add` + `CartState.AddItem` |
| Update quantity          | `CartController.Update` |
| Remove product           | `CartController.Remove` |
| Show total items         | `CartState.GetSummary()` |
| Apply discount (USD)     | `CartState.ApplyDiscount()` |
| Final payable amount     | `summary.Total = Max(0, subtotal - discount)` |
| Generate bill            | `CartController.Bill()` → returns invoice |
| Suspend / Cancel / Payment | "Suspend" = not persisted; "Cancel" = clear; "Payment" = bill |

> Tax = 0% (as specified).

---

## 📝 Notes
- **Product identity**: Based on `ProductName` (case-sensitive string match)
- **Discount**: Flat amount in USD (not percentage)
- **Bill**: Generates unique invoice number and timestamp
- **State**: Lost when app restarts (in-memory only)

---

This backend is **frontend-agnostic**—pair it with your HTML cart UI, a mobile app, or Postman!