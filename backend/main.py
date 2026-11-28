"""
Velvet Ride – FastAPI backend
Simple product API + health check for the sex-toy e-commerce demo.
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, List

app = FastAPI(
    title="Velvet Ride API",
    description="Backend for the Velvet Ride adult lifestyle store",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Demo product catalog (mirrors frontend data)
PRODUCTS = [
    {
        "id": 1,
        "name": "Pulse Vibe Pro",
        "category": "Vibrators",
        "price": 89.0,
        "original_price": 119.0,
        "badge": "bestseller",
        "rating": 4.9,
        "reviews": 312,
        "description": "Powerful dual-motor vibrator with 10 patterns and waterproof design. Soft silicone, USB-C rechargeable.",
        "tags": ["waterproof", "rechargeable", "quiet"],
        "stock": 42,
    },
    {
        "id": 2,
        "name": "Lumina Wand",
        "category": "Wands",
        "price": 129.0,
        "original_price": 159.0,
        "badge": "exclusive",
        "rating": 4.8,
        "reviews": 187,
        "description": "Full-size wand massager with flexible head and heat function. Perfect for full-body pleasure.",
        "tags": ["heat", "powerful", "ergonomic"],
        "stock": 28,
    },
    {
        "id": 3,
        "name": "Velvet Couple Ring",
        "category": "Couples",
        "price": 49.0,
        "original_price": None,
        "badge": "new",
        "rating": 4.7,
        "reviews": 94,
        "description": "Stretchy vibrating ring with remote control. Share the control, share the pleasure.",
        "tags": ["remote", "couples", "rechargeable"],
        "stock": 65,
    },
    {
        "id": 4,
        "name": "Aura Bullet",
        "category": "Bullets",
        "price": 39.0,
        "original_price": 55.0,
        "badge": "bestseller",
        "rating": 4.9,
        "reviews": 521,
        "description": "Discreet, powerful bullet vibrator. Fits in any bag, delivers intense focused stimulation.",
        "tags": ["discreet", "travel", "powerful"],
        "stock": 120,
    },
    {
        "id": 5,
        "name": "Eclipse Suction",
        "category": "Clitoral",
        "price": 99.0,
        "original_price": 129.0,
        "badge": "new",
        "rating": 4.8,
        "reviews": 203,
        "description": "Air-pulse technology meets classic vibration. Completely waterproof for shower play.",
        "tags": ["air-pulse", "waterproof", "quiet"],
        "stock": 37,
    },
    {
        "id": 6,
        "name": "Forge Prostate",
        "category": "Prostate",
        "price": 79.0,
        "original_price": None,
        "badge": None,
        "rating": 4.6,
        "reviews": 156,
        "description": "Curved, textured prostate massager with dual motors and remote. Hands-free pleasure.",
        "tags": ["remote", "hands-free", "textured"],
        "stock": 31,
    },
    {
        "id": 7,
        "name": "Silk Restraint Set",
        "category": "Bondage",
        "price": 65.0,
        "original_price": 85.0,
        "badge": "exclusive",
        "rating": 4.7,
        "reviews": 88,
        "description": "Soft vegan silk restraints with quick-release. Comfortable, stylish, and secure.",
        "tags": ["soft", "beginner", "vegan"],
        "stock": 22,
    },
    {
        "id": 8,
        "name": "Glow Lube Kit",
        "category": "Accessories",
        "price": 34.0,
        "original_price": None,
        "badge": "new",
        "rating": 4.9,
        "reviews": 267,
        "description": "Premium hybrid lube trio: classic, warming, and tingling. Long-lasting and body-safe.",
        "tags": ["body-safe", "hybrid", "trio"],
        "stock": 89,
    },
]


class CartItem(BaseModel):
    product_id: int
    quantity: int


class OrderRequest(BaseModel):
    items: List[CartItem]
    email: Optional[str] = None
    shipping_note: Optional[str] = "Discreet packaging preferred"


@app.get("/")
def root():
    return {
        "store": "Velvet Ride",
        "message": "API is running. Visit /docs for interactive docs.",
        "endpoints": ["/api/products", "/api/products/{id}", "/api/health"],
    }


@app.get("/api/health")
def health():
    return {"status": "ok", "store": "Velvet Ride"}


@app.get("/api/products")
def list_products(category: Optional[str] = None, limit: int = 50):
    results = PRODUCTS
    if category:
        results = [
            p
            for p in PRODUCTS
            if category.lower() in p["category"].lower()
            or any(category.lower() in t for t in p.get("tags", []))
        ]
    return {"count": len(results[:limit]), "products": results[:limit]}


@app.get("/api/products/{product_id}")
def get_product(product_id: int):
    product = next((p for p in PRODUCTS if p["id"] == product_id), None)
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    return product


@app.post("/api/orders")
def create_order(order: OrderRequest):
    """Demo order endpoint – validates stock and returns a mock order ID."""
    total = 0.0
    lines = []
    for item in order.items:
        product = next((p for p in PRODUCTS if p["id"] == item.product_id), None)
        if not product:
            raise HTTPException(status_code=400, detail=f"Product {item.product_id} not found")
        if item.quantity > product["stock"]:
            raise HTTPException(
                status_code=400,
                detail=f"Not enough stock for {product['name']}",
            )
        line_total = product["price"] * item.quantity
        total += line_total
        lines.append(
            {
                "product_id": product["id"],
                "name": product["name"],
                "quantity": item.quantity,
                "unit_price": product["price"],
                "line_total": line_total,
            }
        )

    return {
        "order_id": f"VR-{hash(str(order.items)) % 100000:05d}",
        "status": "pending",
        "total": round(total, 2),
        "items": lines,
        "shipping": "Discreet plain packaging",
        "message": "Order received (demo). In production this would create a real order.",
    }


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
