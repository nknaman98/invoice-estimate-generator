from sqlalchemy import Column, Integer, String, Float
from database import Base


class Item(Base):
    __tablename__ = "items"

    item_code = Column(Integer, primary_key=True, autoincrement=True, index=True)
    item_description = Column(String, nullable=False)
    rate = Column(Float, nullable=False)


class Location(Base):
    __tablename__ = "locations"

    location_id = Column(Integer, primary_key=True, autoincrement=True, index=True)
    location_name = Column(String, nullable=False, unique=True)
