from pydantic import BaseModel, EmailStr
from datetime import datetime
from typing import Optional, List
from .models import TipoUsuario, StatusPedido, TipoAlerta

# Usuário
class UsuarioBase(BaseModel):
    nome: str
    email: EmailStr
    tipo_usuario: TipoUsuario = TipoUsuario.OPERADOR

class UsuarioCreate(UsuarioBase):
    senha: str

class UsuarioUpdate(BaseModel):
    nome: Optional[str] = None
    email: Optional[EmailStr] = None
    tipo_usuario: Optional[TipoUsuario] = None
    ativo: Optional[bool] = None

class Usuario(UsuarioBase):
    id: int
    ativo: bool
    created_at: datetime
    
    class Config:
        from_attributes = True

# Produto
class ProdutoBase(BaseModel):
    nome: str
    categoria: str
    codigo_barras: str
    validade: Optional[datetime] = None
    quantidade_atual: int = 0
    quantidade_minima: int = 5
    preco: float

class ProdutoCreate(ProdutoBase):
    pass

class ProdutoUpdate(BaseModel):
    nome: Optional[str] = None
    categoria: Optional[str] = None
    codigo_barras: Optional[str] = None
    validade: Optional[datetime] = None
    quantidade_atual: Optional[int] = None
    quantidade_minima: Optional[int] = None
    preco: Optional[float] = None

class Produto(ProdutoBase):
    id: int
    created_at: datetime
    
    class Config:
        from_attributes = True

# Fornecedor
class FornecedorBase(BaseModel):
    nome: str
    contato: Optional[str] = None
    condicoes_pagamento: Optional[str] = None

class FornecedorCreate(FornecedorBase):
    pass

class FornecedorUpdate(BaseModel):
    nome: Optional[str] = None
    contato: Optional[str] = None
    condicoes_pagamento: Optional[str] = None

class Fornecedor(FornecedorBase):
    id: int
    created_at: datetime
    
    class Config:
        from_attributes = True

# Preço Fornecedor
class PrecoFornecedorBase(BaseModel):
    fornecedor_id: int
    produto_id: int
    preco: float

class PrecoFornecedorCreate(PrecoFornecedorBase):
    pass

class PrecoFornecedor(PrecoFornecedorBase):
    id: int
    data_atualizacao: datetime
    
    class Config:
        from_attributes = True

# Pedido
class ItemPedidoBase(BaseModel):
    produto_id: int
    quantidade: int
    preco_unitario: float

class ItemPedidoCreate(ItemPedidoBase):
    pass

class ItemPedido(ItemPedidoBase):
    id: int
    
    class Config:
        from_attributes = True

class PedidoBase(BaseModel):
    fornecedor_id: int
    usuario_id: int

class PedidoCreate(PedidoBase):
    itens: List[ItemPedidoCreate]

class PedidoUpdate(BaseModel):
    status: StatusPedido
    data_confirmacao: Optional[datetime] = None

class Pedido(PedidoBase):
    id: int
    status: StatusPedido
    data_criacao: datetime
    data_confirmacao: Optional[datetime] = None
    itens: List[ItemPedido] = []
    
    class Config:
        from_attributes = True

# Alerta
class AlertaBase(BaseModel):
    produto_id: int
    tipo: TipoAlerta

class AlertaCreate(AlertaBase):
    pass

class Alerta(AlertaBase):
    id: int
    data_criacao: datetime
    status: str
    
    class Config:
        from_attributes = True

# IA Agent
class PerguntaIA(BaseModel):
    pergunta: str