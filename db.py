# db.py
import os
from motor.motor_asyncio import AsyncIOMotorClient
from dotenv import load_dotenv

load_dotenv()

MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017")
DB_NAME = os.getenv("DB_NAME", "baby_poridge_db")  # typo kept generic

client = AsyncIOMotorClient(MONGO_URI)
db = client[DB_NAME]

# collections
users_col = db["users"]
products_col = db["products"]
carts_col = db["carts"]