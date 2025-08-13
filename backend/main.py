from flask import Flask, request, jsonify
from flask_cors import CORS
from sqlalchemy import create_engine, Column, Integer, String, Float, DateTime, func
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, Session
from datetime import datetime
import json

# Database setup
SQLALCHEMY_DATABASE_URL = "sqlite:///./cashier_dashboard.db"
engine = create_engine(SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

# Database Models
class Order(Base):
    __tablename__ = "orders"
    
    id = Column(Integer, primary_key=True, index=True)
    table_number = Column(String, index=True)
    items = Column(String)
    total_amount = Column(Float)
    status = Column(String, default="Pending")  # Pending, Paid, Cancelled
    customer_name = Column(String, default="Anonymous")
    order_time = Column(DateTime, default=datetime.utcnow)
    payment_method = Column(String, default="Cash")
    notes = Column(String, nullable=True)

class Payment(Base):
    __tablename__ = "payments"
    
    id = Column(Integer, primary_key=True, index=True)
    order_id = Column(Integer, index=True)
    amount = Column(Float)
    payment_method = Column(String)
    payment_time = Column(DateTime, default=datetime.utcnow)
    transaction_id = Column(String, unique=True, nullable=True)

class Customer(Base):
    __tablename__ = "customers"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    email = Column(String, unique=True, nullable=True)
    phone = Column(String, nullable=True)
    total_orders = Column(Integer, default=0)
    total_spent = Column(Float, default=0.0)
    created_at = Column(DateTime, default=datetime.utcnow)

# Create database tables
Base.metadata.create_all(bind=engine)

# Flask app
app = Flask(__name__)
CORS(app)

# Helper functions
def get_db():
    db = SessionLocal()
    try:
        return db
    finally:
        db.close()

def generate_transaction_id():
    return f"TXN{datetime.now().strftime('%Y%m%d%H%M%S')}"

def serialize_datetime(obj):
    if isinstance(obj, datetime):
        return obj.isoformat()
    raise TypeError(f"Object of type {type(obj)} is not JSON serializable")

# API Routes

@app.route('/')
def root():
    return jsonify({"message": "Cashier Dashboard API is running!"})

@app.route('/health')
def health_check():
    return jsonify({"status": "healthy", "timestamp": datetime.utcnow().isoformat()})

# Orders endpoints
@app.route('/orders/', methods=['GET'])
def get_orders():
    db = get_db()
    try:
        status_filter = request.args.get('status_filter')
        skip = int(request.args.get('skip', 0))
        limit = int(request.args.get('limit', 100))
        
        query = db.query(Order)
        if status_filter:
            query = query.filter(Order.status == status_filter)
        
        orders = query.offset(skip).limit(limit).all()
        
        result = []
        for order in orders:
            result.append({
                'id': order.id,
                'table_number': order.table_number,
                'items': order.items,
                'total_amount': order.total_amount,
                'status': order.status,
                'customer_name': order.customer_name,
                'order_time': order.order_time.isoformat(),
                'payment_method': order.payment_method,
                'notes': order.notes
            })
        
        return jsonify(result)
    finally:
        db.close()

@app.route('/orders/', methods=['POST'])
def create_order():
    db = get_db()
    try:
        data = request.get_json()
        
        db_order = Order(
            table_number=data['table_number'],
            items=data['items'],
            total_amount=float(data['total_amount']),
            customer_name=data.get('customer_name', 'Anonymous'),
            notes=data.get('notes')
        )
        db.add(db_order)
        db.commit()
        db.refresh(db_order)
        
        return jsonify({
            'id': db_order.id,
            'table_number': db_order.table_number,
            'items': db_order.items,
            'total_amount': db_order.total_amount,
            'status': db_order.status,
            'customer_name': db_order.customer_name,
            'order_time': db_order.order_time.isoformat(),
            'payment_method': db_order.payment_method,
            'notes': db_order.notes
        }), 201
    finally:
        db.close()

@app.route('/orders/<int:order_id>', methods=['GET'])
def get_order(order_id):
    db = get_db()
    try:
        order = db.query(Order).filter(Order.id == order_id).first()
        if order is None:
            return jsonify({"detail": "Order not found"}), 404
        
        return jsonify({
            'id': order.id,
            'table_number': order.table_number,
            'items': order.items,
            'total_amount': order.total_amount,
            'status': order.status,
            'customer_name': order.customer_name,
            'order_time': order.order_time.isoformat(),
            'payment_method': order.payment_method,
            'notes': order.notes
        })
    finally:
        db.close()

@app.route('/orders/<int:order_id>', methods=['PUT'])
def update_order(order_id):
    db = get_db()
    try:
        db_order = db.query(Order).filter(Order.id == order_id).first()
        if db_order is None:
            return jsonify({"detail": "Order not found"}), 404
        
        data = request.get_json()
        
        if 'status' in data:
            db_order.status = data['status']
        if 'notes' in data:
            db_order.notes = data['notes']
        
        db.commit()
        db.refresh(db_order)
        
        return jsonify({
            'id': db_order.id,
            'table_number': db_order.table_number,
            'items': db_order.items,
            'total_amount': db_order.total_amount,
            'status': db_order.status,
            'customer_name': db_order.customer_name,
            'order_time': db_order.order_time.isoformat(),
            'payment_method': db_order.payment_method,
            'notes': db_order.notes
        })
    finally:
        db.close()

@app.route('/orders/<int:order_id>', methods=['DELETE'])
def delete_order(order_id):
    db = get_db()
    try:
        db_order = db.query(Order).filter(Order.id == order_id).first()
        if db_order is None:
            return jsonify({"detail": "Order not found"}), 404
        
        db.delete(db_order)
        db.commit()
        return jsonify({"message": "Order deleted successfully"})
    finally:
        db.close()

# Payments endpoints
@app.route('/payments/', methods=['POST'])
def create_payment():
    db = get_db()
    try:
        data = request.get_json()
        
        # Check if order exists
        order = db.query(Order).filter(Order.id == data['order_id']).first()
        if order is None:
            return jsonify({"detail": "Order not found"}), 404
        
        # Create payment
        db_payment = Payment(
            order_id=data['order_id'],
            amount=float(data['amount']),
            payment_method=data.get('payment_method', 'Cash'),
            transaction_id=data.get('transaction_id') or generate_transaction_id()
        )
        db.add(db_payment)
        
        # Update order status
        order.status = "Paid"
        order.payment_method = data.get('payment_method', 'Cash')
        
        db.commit()
        db.refresh(db_payment)
        
        return jsonify({
            'id': db_payment.id,
            'order_id': db_payment.order_id,
            'amount': db_payment.amount,
            'payment_method': db_payment.payment_method,
            'payment_time': db_payment.payment_time.isoformat(),
            'transaction_id': db_payment.transaction_id
        }), 201
    finally:
        db.close()

@app.route('/payments/', methods=['GET'])
def get_payments():
    db = get_db()
    try:
        skip = int(request.args.get('skip', 0))
        limit = int(request.args.get('limit', 100))
        
        payments = db.query(Payment).offset(skip).limit(limit).all()
        
        result = []
        for payment in payments:
            result.append({
                'id': payment.id,
                'order_id': payment.order_id,
                'amount': payment.amount,
                'payment_method': payment.payment_method,
                'payment_time': payment.payment_time.isoformat(),
                'transaction_id': payment.transaction_id
            })
        
        return jsonify(result)
    finally:
        db.close()

# Dashboard statistics
@app.route('/dashboard/stats')
def get_dashboard_stats():
    db = get_db()
    try:
        # Total sales
        total_sales = db.query(Order).filter(Order.status == "Paid").with_entities(
            func.sum(Order.total_amount)
        ).scalar() or 0.0
        
        # Total orders
        total_orders = db.query(Order).count()
        
        # Completed orders
        completed_orders = db.query(Order).filter(Order.status == "Paid").count()
        
        # Pending orders
        pending_orders = db.query(Order).filter(Order.status == "Pending").count()
        
        # Today's sales
        today = datetime.now().date()
        today_sales = db.query(Order).filter(
            Order.status == "Paid",
            func.date(Order.order_time) == today
        ).with_entities(func.sum(Order.total_amount)).scalar() or 0.0
        
        # Today's orders
        today_orders = db.query(Order).filter(
            func.date(Order.order_time) == today
        ).count()
        
        return jsonify({
            'total_sales': total_sales,
            'total_orders': total_orders,
            'completed_orders': completed_orders,
            'pending_orders': pending_orders,
            'today_sales': today_sales,
            'today_orders': today_orders
        })
    finally:
        db.close()

# Search endpoints
@app.route('/search/orders')
def search_orders():
    db = get_db()
    try:
        query = request.args.get('query', '')
        
        orders = db.query(Order).filter(
            Order.table_number.contains(query) |
            Order.items.contains(query) |
            Order.customer_name.contains(query)
        ).all()
        
        result = []
        for order in orders:
            result.append({
                'id': order.id,
                'table_number': order.table_number,
                'items': order.items,
                'total_amount': order.total_amount,
                'status': order.status,
                'customer_name': order.customer_name,
                'order_time': order.order_time.isoformat(),
                'payment_method': order.payment_method,
                'notes': order.notes
            })
        
        return jsonify(result)
    finally:
        db.close()

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=8000, debug=True)
