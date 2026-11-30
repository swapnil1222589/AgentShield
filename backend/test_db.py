import sys
import asyncio
 
if sys.platform == "win32": 
    asyncio.set_event_loop_policy(asyncio.WindowsSelectorEventLoopPolicy()) 

from sqlalchemy.ext.asyncio import create_async_engine
from sqlalchemy import text 

async def test():
    print("Testing connection...", flush=True) 
    engine = create_async_engine("sqlite+aiosqlite:///./test.db")
    async with engine.begin() as conn:
        res = await conn.execute(text("SELECT 1"))
        print("Result:", res.scalar(), flush=True)
    await engine.dispose()
    print("Done!", flush=True)

if __name__ == "__main__":
    asyncio.run(test())
