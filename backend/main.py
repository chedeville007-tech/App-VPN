import os
from contextlib import contextmanager

import psycopg2
import psycopg2.extras
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

DATABASE_URL = os.environ.get("DATABASE_URL")
ALLOWED_ORIGIN = os.environ.get("ALLOWED_ORIGIN", "*")

app = FastAPI(title="StockEurope API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[ALLOWED_ORIGIN],
    allow_methods=["GET"],
    allow_headers=["*"],
)


@contextmanager
def get_conn():
    if not DATABASE_URL:
        raise HTTPException(status_code=500, detail="DATABASE_URL n'est pas configurée sur le service.")
    conn = psycopg2.connect(DATABASE_URL)
    try:
        yield conn
    finally:
        conn.close()


@app.get("/health")
def health():
    return {"status": "ok"}


@app.get("/api/products")
def get_products():
    with get_conn() as conn:
        with conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor) as cur:
            cur.execute("SELECT id, name, category, emoji FROM products ORDER BY name;")
            products = cur.fetchall()
            cur.execute(
                "SELECT product_id, country, flag, store, price, currency, stock, url FROM offers;"
            )
            offers = cur.fetchall()

    offers_by_product = {}
    for offer in offers:
        offers_by_product.setdefault(offer["product_id"], []).append(
            {
                "country": offer["country"],
                "flag": offer["flag"],
                "store": offer["store"],
                "price": float(offer["price"]),
                "currency": offer["currency"],
                "stock": offer["stock"],
                "url": offer["url"],
            }
        )

    return [
        {
            "id": product["id"],
            "name": product["name"],
            "category": product["category"],
            "emoji": product["emoji"],
            "offers": offers_by_product.get(product["id"], []),
        }
        for product in products
    ]
