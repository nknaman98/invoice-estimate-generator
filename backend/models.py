from sqlalchemy import Column, Integer, String, Float
from database import Base


class Item(Base):
    __tablename__ = "items"

    item_code = Column(Integer, primary_key=True, autoincrement=True, index=True)
    item_description = Column(String, nullable=False)
    rate = Column(Float, nullable=False)
