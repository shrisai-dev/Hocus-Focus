from fastapi import APIRouter, HTTPException
from app import storage
from app.schemas import MentalModel, MentalModelCreate

router = APIRouter(prefix="/mental-models", tags=["mental-models"])


@router.get("", response_model=list[MentalModel])
def list_models():
    return storage.list_mental_models()


@router.post("", response_model=MentalModel, status_code=201)
def create_model(payload: MentalModelCreate):
    model = MentalModel(**payload.model_dump())
    return storage.create_mental_model(model)


@router.delete("/{model_id}", status_code=204)
def delete_model(model_id: str):
    if not storage.delete_mental_model(model_id):
        raise HTTPException(status_code=404, detail="Mental model not found")
