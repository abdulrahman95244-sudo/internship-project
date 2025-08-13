# Cashier Dashboard Backend API

A FastAPI-based backend application for the Cashier Dashboard with SQLite3 database.

## Features

- **Orders Management**: Create, read, update, and delete orders
- **Payment Processing**: Handle payments and update order status
- **Customer Management**: Manage customer information
- **Dashboard Statistics**: Real-time analytics and reporting
- **Search Functionality**: Search orders and customers
- **RESTful API**: Full CRUD operations with proper HTTP status codes
- **SQLite Database**: Lightweight, file-based database
- **CORS Support**: Cross-origin resource sharing enabled
- **Auto-generated Documentation**: Interactive API docs with Swagger UI

## Database Schema

### Orders Table
- `id`: Primary key
- `table_number`: Table identifier
- `items`: Order items description
- `total_amount`: Order total
- `status`: Order status (Pending/Paid/Cancelled)
- `customer_name`: Customer name
- `order_time`: Order timestamp
- `rating`: Customer rating (0-5)
- `payment_method`: Payment method used
- `notes`: Additional notes

### Payments Table
- `id`: Primary key
- `order_id`: Reference to order
- `amount`: Payment amount
- `payment_method`: Payment method
- `payment_time`: Payment timestamp
- `transaction_id`: Unique transaction identifier

### Customers Table
- `id`: Primary key
- `name`: Customer name
- `email`: Customer email
- `phone`: Customer phone
- `total_orders`: Total orders count
- `total_spent`: Total amount spent
- `created_at`: Customer registration date

## Installation

1. **Navigate to the backend directory:**
   ```bash
   cd backend
   ```

2. **Create a virtual environment:**
   ```bash
   python -m venv venv
   ```

3. **Activate the virtual environment:**
   - Windows:
     ```bash
     venv\Scripts\activate
     ```
   - macOS/Linux:
     ```bash
     source venv/bin/activate
     ```

4. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

## Setup

1. **Initialize the database with sample data:**
   ```bash
   python init_db.py
   ```

2. **Run the FastAPI server:**
   ```bash
   python main.py
   ```

   Or using uvicorn directly:
   ```bash
   uvicorn main:app --reload --host 0.0.0.0 --port 8000
   ```

## API Endpoints

### Base URL
```
http://localhost:8000
```

### Health Check
- `GET /` - API status
- `GET /health` - Health check

### Orders
- `GET /orders/` - Get all orders (with optional filtering)
- `POST /orders/` - Create new order
- `GET /orders/{order_id}` - Get specific order
- `PUT /orders/{order_id}` - Update order
- `DELETE /orders/{order_id}` - Delete order

### Payments
- `GET /payments/` - Get all payments
- `POST /payments/` - Create new payment
- `GET /payments/{payment_id}` - Get specific payment

### Customers
- `GET /customers/` - Get all customers
- `POST /customers/` - Create new customer
- `GET /customers/{customer_id}` - Get specific customer

### Dashboard
- `GET /dashboard/stats` - Get dashboard statistics

### Search
- `GET /search/orders?query={search_term}` - Search orders
- `GET /search/customers?query={search_term}` - Search customers

## API Documentation

Once the server is running, you can access:

- **Interactive API Documentation (Swagger UI)**: http://localhost:8000/docs
- **Alternative API Documentation (ReDoc)**: http://localhost:8000/redoc

## Example API Usage

### Create a new order
```bash
curl -X POST "http://localhost:8000/orders/" \
  -H "Content-Type: application/json" \
  -d '{
    "table_number": "A1",
    "items": "Pizza Margherita, Coke",
    "total_amount": 18.50,
    "customer_name": "John Doe",
    "notes": "Extra cheese"
  }'
```

### Get all orders
```bash
curl "http://localhost:8000/orders/"
```

### Get dashboard statistics
```bash
curl "http://localhost:8000/dashboard/stats"
```

### Process a payment
```bash
curl -X POST "http://localhost:8000/payments/" \
  -H "Content-Type: application/json" \
  -d '{
    "order_id": 1,
    "amount": 18.50,
    "payment_method": "Credit Card"
  }'
```

## Environment Variables

The application uses the following default configuration:
- Database URL: `sqlite:///./cashier_dashboard.db`
- Host: `0.0.0.0`
- Port: `8000`

## Database File

The SQLite database file (`cashier_dashboard.db`) will be created automatically in the backend directory when you first run the application.

## CORS Configuration

The API is configured to allow requests from:
- `http://localhost:5173` (Vite dev server)
- `http://localhost:3000` (Alternative React dev server)

## Error Handling

The API includes comprehensive error handling:
- 404: Resource not found
- 422: Validation errors
- 500: Internal server errors

All errors return JSON responses with appropriate status codes and error messages.

## Development

### Adding New Endpoints

1. Define Pydantic models for request/response
2. Create the endpoint function
3. Add proper error handling
4. Update this README with the new endpoint

### Database Migrations

For production use, consider using Alembic for database migrations:
```bash
pip install alembic
alembic init alembic
```

## Production Deployment

For production deployment:

1. Use a production ASGI server like Gunicorn with Uvicorn workers
2. Set up proper environment variables
3. Use a production database (PostgreSQL, MySQL)
4. Configure proper CORS origins
5. Set up logging and monitoring

Example production command:
```bash
gunicorn main:app -w 4 -k uvicorn.workers.UvicornWorker --bind 0.0.0.0:8000
```

## License

This project is part of the Cashier Dashboard application.
