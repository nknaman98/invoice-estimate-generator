import os
from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

import models
import schemas
from database import engine, get_db

models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="Invoice Items API")

_cors_origins = os.getenv("CORS_ORIGINS", "http://localhost:3000").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=_cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/items", response_model=list[schemas.Item])
def get_items(db: Session = Depends(get_db)):
    return db.query(models.Item).order_by(models.Item.item_code).all()


@app.post("/api/items", response_model=schemas.Item, status_code=201)
def create_item(item: schemas.ItemCreate, db: Session = Depends(get_db)):
    db_item = models.Item(**item.model_dump())
    db.add(db_item)
    db.commit()
    db.refresh(db_item)
    return db_item


@app.put("/api/items/{item_code}", response_model=schemas.Item)
def update_item(item_code: int, item: schemas.ItemUpdate, db: Session = Depends(get_db)):
    db_item = db.query(models.Item).filter(models.Item.item_code == item_code).first()
    if not db_item:
        raise HTTPException(status_code=404, detail="Item not found")
    db_item.item_description = item.item_description
    db_item.rate = item.rate
    db.commit()
    db.refresh(db_item)
    return db_item


@app.delete("/api/items/{item_code}", status_code=204)
def delete_item(item_code: int, db: Session = Depends(get_db)):
    db_item = db.query(models.Item).filter(models.Item.item_code == item_code).first()
    if not db_item:
        raise HTTPException(status_code=404, detail="Item not found")
    db.delete(db_item)
    db.commit()


@app.get("/api/locations", response_model=list[schemas.Location])
def get_locations(db: Session = Depends(get_db)):
    return db.query(models.Location).order_by(models.Location.location_name).all()


@app.post("/api/locations", response_model=schemas.Location, status_code=201)
def create_location(location: schemas.LocationCreate, db: Session = Depends(get_db)):
    existing = db.query(models.Location).filter(models.Location.location_name.ilike(location.location_name)).first()
    if existing:
        raise HTTPException(status_code=400, detail="Location already exists")
    db_location = models.Location(**location.model_dump())
    db.add(db_location)
    db.commit()
    db.refresh(db_location)
    return db_location


@app.put("/api/locations/{location_id}", response_model=schemas.Location)
def update_location(location_id: int, location: schemas.LocationUpdate, db: Session = Depends(get_db)):
    db_location = db.query(models.Location).filter(models.Location.location_id == location_id).first()
    if not db_location:
        raise HTTPException(status_code=404, detail="Location not found")
    db_location.location_name = location.location_name
    db.commit()
    db.refresh(db_location)
    return db_location


@app.delete("/api/locations/{location_id}", status_code=204)
def delete_location(location_id: int, db: Session = Depends(get_db)):
    db_location = db.query(models.Location).filter(models.Location.location_id == location_id).first()
    if not db_location:
        raise HTTPException(status_code=404, detail="Location not found")
    db.delete(db_location)
    db.commit()


@app.post("/api/items/bulk-upsert", response_model=schemas.BulkUpsertResult)
def bulk_upsert_items(items: list[schemas.ItemCreate], db: Session = Depends(get_db)):
    """
    For each item: if an item with the same description (case-insensitive) exists,
    update its rate. Otherwise create a new item.
    """
    created = 0
    updated = 0
    errors: list[str] = []

    for payload in items:
        try:
            existing = (
                db.query(models.Item)
                .filter(models.Item.item_description.ilike(payload.item_description))
                .first()
            )
            if existing:
                existing.rate = payload.rate
                updated += 1
            else:
                db.add(models.Item(**payload.model_dump()))
                created += 1
        except Exception as e:
            errors.append(f"{payload.item_description}: {str(e)}")

    db.commit()
    return {"created": created, "updated": updated, "errors": errors}
