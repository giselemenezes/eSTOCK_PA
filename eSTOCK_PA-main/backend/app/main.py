from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List
from .database import engine, SessionLocal, Base
from . import models, schemas, auth, crud
from .routes import usuarios, produtos, fornecedores, pedidos, alertas, ia_agent

# Criar tabelas
Base.metadata.create_all(bind=engine)

app = FastAPI(title="eSTOCK API", version="1.0.0")

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Dependency
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# Rotas
app.include_router(usuarios.router, prefix="/api/usuarios", tags=["usuarios"])
app.include_router(produtos.router, prefix="/api/produtos", tags=["produtos"])
app.include_router(fornecedores.router, prefix="/api/fornecedores", tags=["fornecedores"])
app.include_router(pedidos.router, prefix="/api/pedidos", tags=["pedidos"])
app.include_router(alertas.router, prefix="/api/alertas", tags=["alertas"])
app.include_router(ia_agent.router, prefix="/api/ia", tags=["ia"])

@app.get("/")
def root():
    return {"message": "eSTOCK API - Controle de Estoque"}

@app.post("/api/login")
def login(email: str, senha: str, db: Session = Depends(get_db)):
    usuario = crud.get_usuario_by_email(db, email)
    if not usuario or not auth.verify_password(senha, usuario.senha_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Email ou senha inválidos"
        )
    token = auth.create_access_token(data={"sub": usuario.email, "tipo": usuario.tipo_usuario})
    return {"access_token": token, "token_type": "bearer", "usuario": usuario}