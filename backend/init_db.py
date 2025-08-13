from main import SessionLocal, Order, Customer, Payment
from datetime import datetime, timedelta
import random

def init_db():
    db = SessionLocal()
    
    try:
        # Check if data already exists
        existing_orders = db.query(Order).count()
        if existing_orders > 0:
            print("Database already contains data. Skipping initialization.")
            return
        
        # Create sample customers
        customers = [
            Customer(name="John Doe", email="john@example.com", phone="+1234567890"),
            Customer(name="Jane Smith", email="jane@example.com", phone="+1234567891"),
            Customer(name="Mike Johnson", email="mike@example.com", phone="+1234567892"),
            Customer(name="Sarah Wilson", email="sarah@example.com", phone="+1234567893"),
            Customer(name="David Brown", email="david@example.com", phone="+1234567894"),
        ]
        
        for customer in customers:
            db.add(customer)
        db.commit()
        
        # Create sample orders
        menu_items = [
            "Pizza Margherita", "Burger Deluxe", "Pasta Carbonara", "Caesar Salad",
            "Chicken Wings", "Fish & Chips", "Steak", "Sushi Roll", "Taco Combo",
            "Ice Cream Sundae", "Coffee", "Lemonade", "Iced Tea", "Milkshake"
        ]
        
        table_numbers = ["A1", "A2", "A3", "B1", "B2", "B3", "C1", "C2", "C3", "D1", "D2"]
        
        orders = []
        
        # Create orders from the past week
        for i in range(20):
            # Random date within the past week
            days_ago = random.randint(0, 7)
            hours_ago = random.randint(0, 23)
            minutes_ago = random.randint(0, 59)
            
            order_time = datetime.now() - timedelta(
                days=days_ago, 
                hours=hours_ago, 
                minutes=minutes_ago
            )
            
            # Random items (1-4 items per order)
            num_items = random.randint(1, 4)
            selected_items = random.sample(menu_items, num_items)
            items_str = ", ".join(selected_items)
            
            # Random total amount
            total_amount = round(random.uniform(8.0, 45.0), 2)
            
            # Random status (70% paid, 30% pending)
            status = "Paid" if random.random() < 0.7 else "Pending"
            
            # Random customer
            customer = random.choice(customers)
            
            order = Order(
                table_number=random.choice(table_numbers),
                items=items_str,
                total_amount=total_amount,
                status=status,
                customer_name=customer.name,
                order_time=order_time,
                payment_method="Cash" if status == "Paid" else None,
                notes=random.choice([None, "Extra cheese", "No onions", "Spicy", "Well done"])
            )
            
            orders.append(order)
            db.add(order)
        
        db.commit()
        
        # Create payments for paid orders
        paid_orders = db.query(Order).filter(Order.status == "Paid").all()
        
        for order in paid_orders:
            payment_methods = ["Cash", "Credit Card", "Debit Card", "Mobile Payment"]
            
            payment = Payment(
                order_id=order.id,
                amount=order.total_amount,
                payment_method=random.choice(payment_methods),
                payment_time=order.order_time + timedelta(minutes=random.randint(5, 30))
            )
            
            db.add(payment)
        
        db.commit()
        
        # Update customer statistics
        for customer in customers:
            customer_orders = db.query(Order).filter(Order.customer_name == customer.name).all()
            customer.total_orders = len(customer_orders)
            customer.total_spent = sum(order.total_amount for order in customer_orders if order.status == "Paid")
        
        db.commit()
        
        print("Database initialized successfully!")
        print(f"Created {len(customers)} customers")
        print(f"Created {len(orders)} orders")
        print(f"Created {len(paid_orders)} payments")
        
    except Exception as e:
        print(f"Error initializing database: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    init_db()
