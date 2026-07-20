from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from .. import schemas, crud
from ..database import SessionLocal

router = APIRouter()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@router.post("/", response_model=schemas.Fornecedor)
def create_fornecedor(fornecedor: schemas.FornecedorCreate, db: Session = Depends(get_db)):
    return crud.create_fornecedor(db=db, fornecedor=fornecedor)

@router.get("/", response_model=List[schemas.Fornecedor])
def read_fornecedores(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    fornecedores = crud.get_fornecedores(db, skip=skip, limit=limit)
    return fornecedores

@router.get("/{fornecedor_id}", response_model=schemas.Fornecedor)
def read_fornecedor(fornecedor_id: int, db: Session = Depends(get_db)):
    db_fornecedor = crud.get_fornecedor(db, fornecedor_id=fornecedor_id)
    if db_fornecedor is None:
        raise HTTPException(status_code=404, detail="Fornecedor não encontrado")
    return db_fornecedor

@router.put("/{fornecedor_id}", response_model=schemas.Fornecedor)
def update_fornecedor(fornecedor_id: int, fornecedor: schemas.FornecedorUpdate, db: Session = Depends(get_db)):
    db_fornecedor = crud.update_fornecedor(db, fornecedor_id, fornecedor)
    if db_fornecedor is None:
        raise HTTPException(status_code=404, detail="Fornecedor não encontrado")
    return db_fornecedor

@router.post("/precos", response_model=schemas.PrecoFornecedor)
def create_preco_fornecedor(preco: schemas.PrecoFornecedorCreate, db: Session = Depends(get_db)):
    return crud.create_preco_fornecedor(db=db, preco=preco)

@router.get("/{fornecedor_id}/precos", response_model=List[schemas.PrecoFornecedor])
def read_precos_fornecedor(fornecedor_id: int, produto_id: int = None, db: Session = Depends(get_db)):
    return crud.get_precos_fornecedor(db, fornecedor_id, produto_id)