from pydantic import BaseModel, field_validator


class ItemBase(BaseModel):
    item_description: str
    rate: float

    @field_validator("item_description")
    @classmethod
    def description_not_empty(cls, v: str) -> str:
        if not v.strip():
            raise ValueError("Item description cannot be empty")
        return v.strip()

    @field_validator("rate")
    @classmethod
    def rate_must_be_positive(cls, v: float) -> float:
        if v <= 0:
            raise ValueError("Rate must be a positive number")
        return v


class ItemCreate(ItemBase):
    pass


class ItemUpdate(ItemBase):
    pass


class Item(ItemBase):
    item_code: int

    model_config = {"from_attributes": True}


class BulkUpsertResult(BaseModel):
    created: int
    updated: int
    errors: list[str]


class LocationBase(BaseModel):
    location_name: str


class LocationCreate(LocationBase):
    pass


class LocationUpdate(LocationBase):
    pass


class Location(LocationBase):
    location_id: int

    model_config = {"from_attributes": True}
