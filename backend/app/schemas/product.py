from pydantic import BaseModel, Field, condecimal, field_validator
from decimal import Decimal
from typing import Optional
from datetime import datetime


PriceDecimal = condecimal(ge=0, max_digits=10, decimal_places=2)


class ProductCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=255)
    sku: str = Field(..., min_length=1, max_length=100)
    description: Optional[str] = Field(None, max_length=1000)
    price: PriceDecimal
    quantity_in_stock: int = Field(default=0, ge=0)

    @field_validator("sku")
    @classmethod
    def sku_uppercase(cls, v: str) -> str:
        return v.strip().upper()

    @field_validator("name")
    @classmethod
    def name_strip(cls, v: str) -> str:
        return v.strip()


class ProductUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=255)
    description: Optional[str] = Field(None, max_length=1000)
    price: Optional[PriceDecimal] = None
    quantity_in_stock: Optional[int] = Field(None, ge=0)


class ProductResponse(BaseModel):
    id: int
    name: str
    sku: str
    description: Optional[str]
    price: Decimal
    quantity_in_stock: int
    created_at: datetime
    updated_at: Optional[datetime]

    model_config = {"from_attributes": True}
