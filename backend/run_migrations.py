"""
Migration runner script
Run this script to apply all database migrations in sequence.
"""

import os
import sys
from pathlib import Path

# Add the backend directory to Python path
backend_dir = Path(__file__).parent
sys.path.insert(0, str(backend_dir))

def run_migrations():
    """Run all migrations in sequence"""
    migrations_dir = backend_dir / 'migrations'
    
    if not migrations_dir.exists():
        print("Migrations directory not found!")
        return
    
    # Get all migration files and sort them
    migration_files = sorted([f for f in migrations_dir.glob('*.py') if f.name != '__init__.py'])
    
    if not migration_files:
        print("No migration files found!")
        return
    
    print(f"Found {len(migration_files)} migration(s)")
    print("="*50)
    
    for migration_file in migration_files:
        print(f"Running migration: {migration_file.name}")
        
        try:
            # Import and run the migration
            import importlib.util
            spec = importlib.util.spec_from_file_location(
                migration_file.stem, 
                migration_file
            )
            migration_module = importlib.util.module_from_spec(spec)
            spec.loader.exec_module(migration_module)
            
            # Run the upgrade function
            if hasattr(migration_module, 'upgrade'):
                migration_module.upgrade()
                print(f"✓ {migration_file.name} completed successfully")
            else:
                print(f"✗ {migration_file.name} has no upgrade function")
                
        except Exception as e:
            print(f"✗ Error running {migration_file.name}: {e}")
            print("Migration failed. Please check the error and try again.")
            return
        
        print("-" * 30)
    
    print("All migrations completed successfully!")
    print("="*50)

if __name__ == "__main__":
    print("Starting database migrations...")
    run_migrations()
