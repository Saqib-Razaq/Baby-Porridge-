# models.py
from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List

class ProductIn(BaseModel):
    name: str = Field(..., example="Banana Porridge")
    desc: str = Field("", example="Soft and creamy")
    image: Optional[str] = Field(None, example="images/porridge1.jpg")
    price: float = Field(..., example=250.0)

class ProductOut(ProductIn):
    id: Optional[str]

class UserCreds(BaseModel):
    email: EmailStr
    password: str

class AddCartItem(BaseModel):
    email: EmailStr
    password: str
    product: ProductIn

class CartResponse(BaseModel):
    email: EmailStr
    items: List[ProductIn]