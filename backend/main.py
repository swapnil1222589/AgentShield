import sys
import os

# Add boths current dir and parent dir to sys.path so imports work regardless of working dirs
current_dir = os.path.abspath(os.path.dirname(__file__)) 
parent_dir = os.path.abspath(os.path.join(current_dir, ".."))

if current_dir not in sys.path:
    sys.path.insert(0, current_dir)
if parent_dir not in sys.path: 
    sys.path.insert(0, parent_dir)

try:
    from backend.app.main import app 
except ImportError:
    from app.main import app

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000) 
