from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional
from .. import schemas, crud
from ..database import SessionLocal

router = APIRouter()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@router.get("/", response_model=List[schemas.Alerta])
def read_alertas(skip: int = 0, limit: int = 100, status: Optional[str] = None, db: Session = Depends(get_db)):
    alertas = crud.get_alertas(db, skip=skip, limit=limit, status=status)
    return alertas

@router.get("/ativos", response_model=List[schemas.Alerta])
def read_alertas_ativos(db: Session = Depends(get_db)):
    return crud.get_alertas_ativos(db)

@router.put("/{alerta_id}/resolver", response_model=schemas.Alerta)
def resolver_alerta(alerta_id: int, db: Session = Depends(get_db)):
    db_alerta = crud.resolver_alerta(db, alerta_id)
    if db_alerta is None:
        raise HTTPException(status_code=404, detail="Alerta não encontrado")
    return db_alerta

@router.post("/verificar")
def verificar_alertas(db: Session = Depends(get_db)):
    alertas_estoque = crud.verificar_alertas_estoque_baixo(db)
    alertas_vencimento = crud.verificar_alertas_vencimento(db)
    return {
        "alertas_estoque_baixo": len(alertas_estoque),
        "alertas_vencimento": len(alertas_vencimento)
    }