from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

import models
import schemas
from database import engine, get_db

models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="Invoice Items API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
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
