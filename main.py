# main.py
import os
import asyncio
from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from passlib.context import CryptContext
from typing import List
from dotenv import load_dotenv
from bson.objectid import ObjectId

from db import users_col, products_col, carts_col
from models import ProductIn, UserCreds, AddCartItem, CartResponse

load_dotenv()

# Config
ADMIN_USER = os.getenv("ADMIN_USER", "admin")
ADMIN_PASS = os.getenv("ADMIN_PASS", "admin123")
DEFAULT_PORT = int(os.getenv("PORT", 8000))

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

app = FastAPI(title="Baby Porridge API")

# Allow CORS for local dev - adjust origins as needed
origins = os.getenv("CORS_ORIGINS", "http://localhost:8000,http://127.0.0.1:5500").split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in origins],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# utils
def hash_password(password: str) -> str:
    return pwd_context.hash(password)

def verify_password(plain: str, hashed: str) -> bool:
    return pwd_context.verify(plain, hashed)

async def ensure_admin_user():
    """Ensure admin user exists (stored in users collection with role='admin')."""
    admin = await users_col.find_one({"email": ADMIN_USER})
    if not admin:
        await users_col.insert_one({
            "email": ADMIN_USER,
            "password": hash_password(ADMIN_PASS),
            "role": "admin"
        })
        print("Admin user created:", ADMIN_USER)
    else:
        # if admin exists but password env differs, don't change DB automatically
        pass

@app.on_event("startup")
async def startup_event():
    # ensure admin
    await ensure_admin_user()
    # ensure products collection has some sample (optional)
    # We won't auto-seed; frontend can add products using admin.

# -------------------- Products --------------------

@app.get("/products", response_model=List[ProductIn])
async def list_products():
    docs = products_col.find({})
    items = []
    async for d in docs:
        items.append(ProductIn(
            name=d.get("name"),
            desc=d.get("desc",""),
            image=d.get("image"),
            price=float(d.get("price", 0))
        ))
    return items

@app.post("/product/add", status_code=201)
async def add_product(product: ProductIn, creds: UserCreds):
    """
    Add product only if creds match an admin user.
    creds.email should be admin username (set in ENV) or admin document in DB.
    """
    # verify admin
    admin_user = await users_col.find_one({"email": creds.email})
    if not admin_user:
        raise HTTPException(status_code=401, detail="Admin user not found")
    if admin_user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Not an admin")
    if not verify_password(creds.password, admin_user.get("password")):
        raise HTTPException(status_code=401, detail="Invalid admin credentials")

    doc = {
        "name": product.name,
        "desc": product.desc,
        "image": product.image,
        "price": float(product.price)
    }
    res = await products_col.insert_one(doc)
    return {"ok": True, "inserted_id": str(res.inserted_id)}

# -------------------- User / Cart --------------------

@app.post("/user/upsert")
async def upsert_user(creds: UserCreds):
    """
    Create a user if not exists. If exists, verify password.
    Returns OK on success.
    """
    user = await users_col.find_one({"email": creds.email})
    if not user:
        # create user
        hashed = hash_password(creds.password)
        await users_col.insert_one({"email": creds.email, "password": hashed, "role": "user"})
        # create empty cart doc
        await carts_col.insert_one({"email": creds.email, "items": []})
        return {"ok": True, "created": True}
    else:
        # verify password
        if verify_password(creds.password, user.get("password")):
            # ensure cart exists
            existing = await carts_col.find_one({"email": creds.email})
            if not existing:
                await carts_col.insert_one({"email": creds.email, "items": []})
            return {"ok": True, "created": False}
        else:
            raise HTTPException(status_code=401, detail="Invalid credentials")

@app.post("/cart/add")
async def add_to_cart(payload: AddCartItem):
    """
    Verify user (create if not exists) then add product into user's cart.
    """
    email = payload.email
    password = payload.password

    # upsert user or verify
    user = await users_col.find_one({"email": email})
    if not user:
        # create user
        hashed = hash_password(password)
        await users_col.insert_one({"email": email, "password": hashed, "role": "user"})
        await carts_col.insert_one({"email": email, "items": []})
    else:
        if not verify_password(password, user.get("password")):
            raise HTTPException(status_code=401, detail="Invalid credentials")

    # push product into cart
    product_doc = {
        "name": payload.product.name,
        "desc": payload.product.desc,
        "image": payload.product.image,
        "price": float(payload.product.price)
    }
    await carts_col.update_one({"email": email}, {"$push": {"items": product_doc}}, upsert=True)
    return {"ok": True, "message": "Product added to cart"}

@app.post("/cart/get", response_model=CartResponse)
async def get_cart(creds: UserCreds):
    """
    Return user's cart items after verifying credentials.
    """
    user = await users_col.find_one({"email": creds.email})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    if not verify_password(creds.password, user.get("password")):
        raise HTTPException(status_code=401, detail="Invalid credentials")

    cart = await carts_col.find_one({"email": creds.email})
    items = cart.get("items", []) if cart else []
    return {"email": creds.email, "items": items}

# -------------------- Optional: remove from cart --------------------
@app.post("/cart/remove")
async def remove_from_cart(payload: dict):
    """
    payload: { email, password, index }
    Removes item at index for the user's cart.
    """
    email = payload.get("email")
    password = payload.get("password")
    index = int(payload.get("index", -1))
    if index < 0:
        raise HTTPException(status_code=400, detail="Invalid index")

    user = await users_col.find_one({"email": email})
    if not user or not verify_password(password, user.get("password")):
        raise HTTPException(status_code=401, detail="Invalid credentials")

    cart = await carts_col.find_one({"email": email})
    if not cart:
        raise HTTPException(status_code=404, detail="Cart not found")

    items = cart.get("items", [])
    if index >= len(items):
        raise HTTPException(status_code=400, detail="Index out of range")

    items.pop(index)
    await carts_col.update_one({"email": email}, {"$set": {"items": items}})
    return {"ok": True, "message": "Item removed"}