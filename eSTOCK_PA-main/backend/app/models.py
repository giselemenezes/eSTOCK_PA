from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, Enum, Boolean, Text
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from .database import Base
import enum

class TipoUsuario(str, enum.Enum):
    OPERADOR = "operador"
    ADMINISTRADOR = "administrador"

class StatusPedido(str, enum.Enum):
    SUGERIDO = "sugerido"
    CONFIRMADO = "confirmado"
    REJEITADO = "rejeitado"
    RECEBIDO = "recebido"

class TipoAlerta(str, enum.Enum):
    ESTOQUE_BAIXO = "estoque_baixo"
    VENCIMENTO = "vencimento"
    ALTA_DEMANDA = "alta_demanda"

class Usuario(Base):
    __tablename__ = "usuarios"
    
    id = Column(Integer, primary_key=True, index=True)
    nome = Column(String, nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)
    senha_hash = Column(String, nullable=False)
    tipo_usuario = Column(Enum(TipoUsuario), default=TipoUsuario.OPERADOR)
    ativo = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    pedidos = relationship("Pedido", back_populates="usuario")

class Produto(Base):
    __tablename__ = "produtos"
    
    id = Column(Integer, primary_key=True, index=True)
    nome = Column(String, nullable=False)
    categoria = Column(String, nullable=False)
    codigo_barras = Column(String, unique=True, index=True)
    validade = Column(DateTime, nullable=True)
    quantidade_atual = Column(Integer, default=0)
    quantidade_minima = Column(Integer, default=5)
    preco = Column(Float, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    precos_fornecedor = relationship("PrecoFornecedor", back_populates="produto")
    itens_pedido = relationship("ItemPedido", back_populates="produto")
    alertas = relationship("Alerta", back_populates="produto")

class Fornecedor(Base):
    __tablename__ = "fornecedores"
    
    id = Column(Integer, primary_key=True, index=True)
    nome = Column(String, nullable=False)
    contato = Column(String)
    condicoes_pagamento = Column(String)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    precos = relationship("PrecoFornecedor", back_populates="fornecedor")
    pedidos = relationship("Pedido", back_populates="fornecedor")

class PrecoFornecedor(Base):
    __tablename__ = "precos_fornecedor"
    
    id = Column(Integer, primary_key=True, index=True)
    fornecedor_id = Column(Integer, ForeignKey("fornecedores.id"), nullable=False)
    produto_id = Column(Integer, ForeignKey("produtos.id"), nullable=False)
    preco = Column(Float, nullable=False)
    data_atualizacao = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    
    fornecedor = relationship("Fornecedor", back_populates="precos")
    produto = relationship("Produto", back_populates="precos_fornecedor")

class Pedido(Base):
    __tablename__ = "pedidos"
    
    id = Column(Integer, primary_key=True, index=True)
    fornecedor_id = Column(Integer, ForeignKey("fornecedores.id"), nullable=False)
    usuario_id = Column(Integer, ForeignKey("usuarios.id"), nullable=False)
    status = Column(Enum(StatusPedido), default=StatusPedido.SUGERIDO)
    data_criacao = Column(DateTime(timezone=True), server_default=func.now())
    data_confirmacao = Column(DateTime(timezone=True), nullable=True)
    
    fornecedor = relationship("Fornecedor", back_populates="pedidos")
    usuario = relationship("Usuario", back_populates="pedidos")
    itens = relationship("ItemPedido", back_populates="pedido")

class ItemPedido(Base):
    __tablename__ = "itens_pedido"
    
    id = Column(Integer, primary_key=True, index=True)
    pedido_id = Column(Integer, ForeignKey("pedidos.id"), nullable=False)
    produto_id = Column(Integer, ForeignKey("produtos.id"), nullable=False)
    quantidade = Column(Integer, nullable=False)
    preco_unitario = Column(Float, nullable=False)
    
    pedido = relationship("Pedido", back_populates="itens")
    produto = relationship("Produto", back_populates="itens_pedido")

class Alerta(Base):
    __tablename__ = "alertas"
    
    id = Column(Integer, primary_key=True, index=True)
    produto_id = Column(Integer, ForeignKey("produtos.id"), nullable=False)
    tipo = Column(Enum(TipoAlerta), nullable=False)
    data_criacao = Column(DateTime(timezone=True), server_default=func.now())
    status = Column(String, default="ativo")  # ativo, resolvido
    
    produto = relationship("Produto", back_populates="alertas")