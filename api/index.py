import sys
import os

root_dir = os.path.abspath(os.path.dirname(__file__))
parent_dir = os.path.abspath(os.path.join(root_dir, ".."))

if parent_dir not in sys.path:
    sys.path.insert(0, parent_dir)

try:
    from backend.app.main import app
except ImportError:
    from backend.main import app

__all__ = ["app"]
