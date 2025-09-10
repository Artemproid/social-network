# Import all the models, so that Base has them before being
# imported by Alembic
from app.db.base_class import Base  # noqa
from app.models.user import User  # noqa
from app.models.message import Message  # noqa
from app.models.chat import Chat, ChatParticipant  # noqa

# Простая миграция: добавить недостающие колонки Stripe для Postgres и SQLite
try:
    from app.db.session import engine
    dialect = engine.dialect.name
    with engine.connect() as conn:
        if dialect == "postgresql":
            try:
                conn.execute("""
                ALTER TABLE users ADD COLUMN IF NOT EXISTS stripe_customer_id VARCHAR UNIQUE
                """)
            except Exception:
                pass
            try:
                conn.execute("""
                ALTER TABLE users ADD COLUMN IF NOT EXISTS stripe_subscription_id VARCHAR
                """)
            except Exception:
                pass
        else:
            # SQLite: нет IF NOT EXISTS для ADD COLUMN на старых версиях — пробуем и глотаем ошибку
            try:
                conn.execute("ALTER TABLE users ADD COLUMN stripe_customer_id VARCHAR")
            except Exception:
                pass
            try:
                conn.execute("ALTER TABLE users ADD COLUMN stripe_subscription_id VARCHAR")
            except Exception:
                pass
except Exception:
    # На случай, если engine ещё не инициализирован на этапе импорта
    pass 