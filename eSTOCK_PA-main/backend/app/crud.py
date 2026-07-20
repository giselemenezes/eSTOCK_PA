from sqlalchemy.orm import Session
from . import models, schemas
from datetime import datetime, timedelta
from typing import List, Optional
import bcrypt

# Usuário
def get_usuario(db: Session, usuario_id: int):
    return db.query(models.Usuario).filter(models.Usuario.id == usuario_id).first()

def get_usuario_by_email(db: Session, email: str):
    return db.query(models.Usuario).filter(models.Usuario.email == email).first()

def get_usuarios(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.Usuario).offset(skip).limit(limit).all()

def create_usuario(db: Session, usuario: schemas.UsuarioCreate):
    hashed_password = bcrypt.hashpw(usuario.senha.encode('utf-8'), bcrypt.gensalt())
    db_usuario = models.Usuario(
        nome=usuario.nome,
        email=usuario.email,
        senha_hash=hashed_password.decode('utf-8'),
        tipo_usuario=usuario.tipo_usuario
    )
    db.add(db_usuario)
    db.commit()
    db.refresh(db_usuario)
    return db_usuario

def update_usuario(db: Session, usuario_id: int, usuario_update: schemas.UsuarioUpdate):
    db_usuario = get_usuario(db, usuario_id)
    if not db_usuario:
        return None
    for key, value in usuario_update.dict(exclude_unset=True).items():
        setattr(db_usuario, key, value)
    db.commit()
    db.refresh(db_usuario)
    return db_usuario

# Produto
def get_produto(db: Session, produto_id: int):
    return db.query(models.Produto).filter(models.Produto.id == produto_id).first()

def get_produto_by_barcode(db: Session, codigo_barras: str):
    return db.query(models.Produto).filter(models.Produto.codigo_barras == codigo_barras).first()

def get_produtos(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.Produto).offset(skip).limit(limit).all()

def create_produto(db: Session, produto: schemas.ProdutoCreate):
    db_produto = models.Produto(**produto.dict())
    db.add(db_produto)
    db.commit()
    db.refresh(db_produto)
    return db_produto

def update_produto(db: Session, produto_id: int, produto_update: schemas.ProdutoUpdate):
    db_produto = get_produto(db, produto_id)
    if not db_produto:
        return None
    for key, value in produto_update.dict(exclude_unset=True).items():
        setattr(db_produto, key, value)
    db.commit()
    db.refresh(db_produto)
    return db_produto

def delete_produto(db: Session, produto_id: int):
    db_produto = get_produto(db, produto_id)
    if not db_produto:
        return False
    db.delete(db_produto)
    db.commit()
    return True

# Fornecedor
def get_fornecedor(db: Session, fornecedor_id: int):
    return db.query(models.Fornecedor).filter(models.Fornecedor.id == fornecedor_id).first()

def get_fornecedores(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.Fornecedor).offset(skip).limit(limit).all()

def create_fornecedor(db: Session, fornecedor: schemas.FornecedorCreate):
    db_fornecedor = models.Fornecedor(**fornecedor.dict())
    db.add(db_fornecedor)
    db.commit()
    db.refresh(db_fornecedor)
    return db_fornecedor

def update_fornecedor(db: Session, fornecedor_id: int, fornecedor_update: schemas.FornecedorUpdate):
    db_fornecedor = get_fornecedor(db, fornecedor_id)
    if not db_fornecedor:
        return None
    for key, value in fornecedor_update.dict(exclude_unset=True).items():
        setattr(db_fornecedor, key, value)
    db.commit()
    db.refresh(db_fornecedor)
    return db_fornecedor

# Preço Fornecedor
def create_preco_fornecedor(db: Session, preco: schemas.PrecoFornecedorCreate):
    db_preco = models.PrecoFornecedor(**preco.dict())
    db.add(db_preco)
    db.commit()
    db.refresh(db_preco)
    return db_preco

def get_precos_fornecedor(db: Session, fornecedor_id: int, produto_id: Optional[int] = None):
    query = db.query(models.PrecoFornecedor).filter(models.PrecoFornecedor.fornecedor_id == fornecedor_id)
    if produto_id:
        query = query.filter(models.PrecoFornecedor.produto_id == produto_id)
    return query.all()

# Pedido
def create_pedido(db: Session, pedido: schemas.PedidoCreate):
    db_pedido = models.Pedido(
        fornecedor_id=pedido.fornecedor_id,
        usuario_id=pedido.usuario_id
    )
    db.add(db_pedido)
    db.commit()
    db.refresh(db_pedido)
    
    for item in pedido.itens:
        db_item = models.ItemPedido(
            pedido_id=db_pedido.id,
            produto_id=item.produto_id,
            quantidade=item.quantidade,
            preco_unitario=item.preco_unitario
        )
        db.add(db_item)
    db.commit()
    db.refresh(db_pedido)
    return db_pedido

def get_pedidos(db: Session, skip: int = 0, limit: int = 100, status: Optional[str] = None):
    query = db.query(models.Pedido)
    if status:
        query = query.filter(models.Pedido.status == status)
    return query.offset(skip).limit(limit).all()

def update_pedido_status(db: Session, pedido_id: int, status: models.StatusPedido):
    db_pedido = db.query(models.Pedido).filter(models.Pedido.id == pedido_id).first()
    if not db_pedido:
        return None
    db_pedido.status = status
    if status == models.StatusPedido.CONFIRMADO:
        db_pedido.data_confirmacao = datetime.now()
    db.commit()
    db.refresh(db_pedido)
    return db_pedido

# Alerta
def create_alerta(db: Session, alerta: schemas.AlertaCreate):
    db_alerta = models.Alerta(**alerta.dict(), status="ativo")
    db.add(db_alerta)
    db.commit()
    db.refresh(db_alerta)
    return db_alerta

def get_alertas(db: Session, skip: int = 0, limit: int = 100, status: Optional[str] = None):
    query = db.query(models.Alerta)
    if status:
        query = query.filter(models.Alerta.status == status)
    return query.offset(skip).limit(limit).all()

def get_alertas_ativos(db: Session):
    return db.query(models.Alerta).filter(models.Alerta.status == "ativo").all()

def resolver_alerta(db: Session, alerta_id: int):
    db_alerta = db.query(models.Alerta).filter(models.Alerta.id == alerta_id).first()
    if not db_alerta:
        return None
    db_alerta.status = "resolvido"
    db.commit()
    db.refresh(db_alerta)
    return db_alerta

# Verificar alertas automáticos
def verificar_alertas_estoque_baixo(db: Session):
    produtos = db.query(models.Produto).filter(
        models.Produto.quantidade_atual <= models.Produto.quantidade_minima
    ).all()
    
    alertas_criados = []
    for produto in produtos:
        # Verificar se já existe alerta ativo para este produto
        alerta_existente = db.query(models.Alerta).filter(
            models.Alerta.produto_id == produto.id,
            models.Alerta.tipo == models.TipoAlerta.ESTOQUE_BAIXO,
            models.Alerta.status == "ativo"
        ).first()
        
        if not alerta_existente:
            db_alerta = models.Alerta(
                produto_id=produto.id,
                tipo=models.TipoAlerta.ESTOQUE_BAIXO,
                status="ativo"
            )
            db.add(db_alerta)
            alertas_criados.append(db_alerta)
    
    if alertas_criados:
        db.commit()
        for alerta in alertas_criados:
            db.refresh(alerta)
    return alertas_criados

def verificar_alertas_vencimento(db: Session, dias_antecedencia: int = 7):
    data_limite = datetime.now() + timedelta(days=dias_antecedencia)
    produtos = db.query(models.Produto).filter(
        models.Produto.validade.isnot(None),
        models.Produto.validade <= data_limite,
        models.Produto.validade >= datetime.now()
    ).all()
    
    alertas_criados = []
    for produto in produtos:
        alerta_existente = db.query(models.Alerta).filter(
            models.Alerta.produto_id == produto.id,
            models.Alerta.tipo == models.TipoAlerta.VENCIMENTO,
            models.Alerta.status == "ativo"
        ).first()
        
        if not alerta_existente:
            db_alerta = models.Alerta(
                produto_id=produto.id,
                tipo=models.TipoAlerta.VENCIMENTO,
                status="ativo"
            )
            db.add(db_alerta)
            alertas_criados.append(db_alerta)
    
    if alertas_criados:
        db.commit()
        for alerta in alertas_criados:
            db.refresh(alerta)
    return alertas_criados