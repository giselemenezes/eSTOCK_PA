from sqlalchemy.orm import Session
from datetime import datetime, timedelta
from .. import models, schemas

def verificar_alertas_estoque_baixo(db: Session):
    """
    Verifica produtos com estoque abaixo do mínimo e gera alertas
    """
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
    """
    Verifica produtos que vencem nos próximos dias e gera alertas
    """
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

def verificar_todos_alertas(db: Session):
    """
    Verifica todos os tipos de alertas
    """
    alertas_estoque = verificar_alertas_estoque_baixo(db)
    alertas_vencimento = verificar_alertas_vencimento(db)
    
    return {
        "alertas_estoque_baixo": len(alertas_estoque),
        "alertas_vencimento": len(alertas_vencimento),
        "total": len(alertas_estoque) + len(alertas_vencimento)
    }