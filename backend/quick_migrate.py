import os
import sys

# Ensure /app is on sys.path inside container
sys.path.append('/app')

from sqlalchemy import text

def quick_migrate():
    try:
        from app.db.session import engine
        dialect = engine.dialect.name
        with engine.begin() as conn:
            # Users: stripe cols
            if dialect == 'sqlite':
                for stmt in [
                    "ALTER TABLE users ADD COLUMN stripe_customer_id VARCHAR",
                    "ALTER TABLE users ADD COLUMN stripe_subscription_id VARCHAR",
                    "ALTER TABLE messages ADD COLUMN delivered_at DATETIME",
                    "ALTER TABLE messages ADD COLUMN read_at DATETIME",
                ]:
                    try:
                        conn.execute(text(stmt))
                    except Exception:
                        pass
            elif dialect == 'postgresql':
                for stmt in [
                    "ALTER TABLE users ADD COLUMN IF NOT EXISTS stripe_customer_id VARCHAR UNIQUE",
                    "ALTER TABLE users ADD COLUMN IF NOT EXISTS stripe_subscription_id VARCHAR",
                    "ALTER TABLE messages ADD COLUMN IF NOT EXISTS delivered_at TIMESTAMPTZ",
                    "ALTER TABLE messages ADD COLUMN IF NOT EXISTS read_at TIMESTAMPTZ",
                ]:
                    try:
                        conn.execute(text(stmt))
                    except Exception:
                        pass
        print("✅ Quick migrate: users.stripe_*, messages.delivered_at/read_at ensured")
    except Exception as e:
        print(f"⚠️ Quick migrate skipped/failed: {e}")

if __name__ == '__main__':
    quick_migrate() 