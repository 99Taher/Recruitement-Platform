from .connection import engine, Base


def init_database():
    """Create all database tables if they don't exist."""
    # Import all models so they are registered with Base
    import models  # noqa: F401
    Base.metadata.create_all(bind=engine)
    print("✅ Database tables created successfully.")
