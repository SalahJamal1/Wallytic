from typing import TypeVar, Generic, Type,List

from sqlalchemy.orm import Session
from fastapi import HTTPException,status
T=TypeVar("T")
class GenericRepository(Generic[T]):
    def __init__(self, db: Session,model: Type[T]):
        self.db = db
        self.model = model


    def get_all(self) -> List[T]:
            return self.db.query(self.model).all()

    def get_by_id(self, id: int) -> T:

        obj= self.db.query(self.model).filter(self.model.id == id).first()
        if not obj:
            raise HTTPException(detail=f"{self.model.__name__} not found",status_code=status.HTTP_404_NOT_FOUND)
        return obj

    def create(self, obj: T) -> T:
        
        self.db.add(obj)
        self.db.commit()
        self.db.refresh(obj)
        return obj

    def update(self, id:int,data: T) -> T:
        obj=self.get_by_id(id)
        for key, value in data.items():
            if hasattr(obj, key):
                setattr(obj, key, value)
        self.db.commit()
        self.db.refresh(obj)

        return obj



    def delete(self, id: int) -> None:
        obj=self.get_by_id(id)
        self.db.delete(obj)
        self.db.commit()

