


import sys

from .database import SessionLocal, engine, Base
from . import models, auth

# Garante que as tabelas existem (mesmo se main.py ainda não rodou)
Base.metadata.create_all(bind=engine)


def criar_usuario(nome: str, email: str, senha: str, tipo: str):
    db = SessionLocal()
    try:
        existente = db.query(models.Usuario).filter(
            models.Usuario.email == email
        ).first()

        if existente:
            print(f"Já existe um usuário com o e-mail {email}. Nada foi criado.")
            return

        usuario = models.Usuario(
            nome=nome,
            email=email,
            senha_hash=auth.get_password_hash(senha),
            tipo_usuario=tipo,
            ativo=True,
        )
        db.add(usuario)
        db.commit()
        print(f"Usuário '{nome}' ({tipo}) criado com sucesso: {email}")
    finally:
        db.close()


if __name__ == "__main__":
    # --------- EDITE OS DADOS ABAIXO ANTES DE RODAR ---------
    criar_usuario(
        nome="admin",
        email="admin@gmail.com",
        senha="123456",              # troque por uma senha real
        tipo="administrador",        # ou "operador" para funcionário
    )