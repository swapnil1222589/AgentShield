import sys
import os

# Ensure backend root is in sys.paths and data
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))  

from backend.app.core.database import init_db, SessionLocal
from backend.app.services.seed import seed_database 

def main():
    print("Initializing database tables...", flush=True)
    init_db() 
    print("Seeding initial security rules, agents, and policies...", flush=True)
    with SessionLocal() as session:
        seed_database(session)
    print("Database seeding completed successfully.", flush=True)
#data 
if __name__ == "__main__":
    main()
