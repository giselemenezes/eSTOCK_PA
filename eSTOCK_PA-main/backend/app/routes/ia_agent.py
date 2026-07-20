from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from .. import schemas, crud
from ..database import SessionLocal
import os
from openai import OpenAI
from dotenv import load_dotenv
import re

load_dotenv()

router = APIRouter()

# Inicializar cliente OpenAI
client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# Prompt para conversão de linguagem natural para SQL
SYSTEM_PROMPT = """
Você é um assistente que converte perguntas em linguagem natural sobre estoque em consultas SQL válidas para um banco de dados PostgreSQL.

O banco de dados tem as seguintes tabelas:
- usuarios (id, nome, email, senha_hash, tipo_usuario, ativo, created_at)
- produtos (id, nome, categoria, codigo_barras, validade, quantidade_atual, quantidade_minima, preco, created_at)
- fornecedores (id, nome, contato, condicoes_pagamento, created_at)
- precos_fornecedor (id, fornecedor_id, produto_id, preco, data_atualizacao)
- pedidos (id, fornecedor_id, usuario_id, status, data_criacao, data_confirmacao)
- itens_pedido (id, pedido_id, produto_id, quantidade, preco_unitario)
- alertas (id, produto_id, tipo, data_criacao, status)

Regras:
1. Retorne APENAS a consulta SQL, sem formatação ou texto adicional.
2. Use a sintaxe correta do PostgreSQL.
3. Use nomes de tabelas e colunas exatamente como estão definidos.
4. Para perguntas sobre "esta semana", considere a data atual.
5. Para perguntas sobre "falta" ou "estoque baixo", use a coluna quantidade_atual e quantidade_minima.

Exemplos:
Pergunta: "quais produtos vencem esta semana?"
SQL: SELECT * FROM produtos WHERE validade >= CURRENT_DATE AND validade <= CURRENT_DATE + INTERVAL '7 days';

Pergunta: "o que está em falta no estoque?"
SQL: SELECT * FROM produtos WHERE quantidade_atual <= quantidade_minima;
"""

@router.post("/perguntar")
def perguntar_ia(request: schemas.PerguntaIA, db: Session = Depends(get_db)):
    try:
        # Gerar SQL a partir da pergunta
        response = client.chat.completions.create(
            model="gpt-3.5-turbo",
            messages=[
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user", "content": request.pergunta}
            ],
            temperature=0.1
        )
        
        sql_query = response.choices[0].message.content.strip()
        
        # Remover formatação markdown se presente
        sql_query = re.sub(r'^```sql\s*', '', sql_query)
        sql_query = re.sub(r'```$', '', sql_query)
        
        # Executar a consulta SQL
        from sqlalchemy import text
        result = db.execute(text(sql_query))
        columns = result.keys()
        rows = result.fetchall()
        
        # Converter resultados para dict
        resultados = []
        for row in rows:
            resultado_dict = {}
            for idx, col in enumerate(columns):
                # Converter objetos datetime para string
                value = row[idx]
                if hasattr(value, 'isoformat'):
                    value = value.isoformat()
                resultado_dict[col] = value
            resultados.append(resultado_dict)
        
        return {
            "pergunta": request.pergunta,
            "sql_gerado": sql_query,
            "resultados": resultados
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erro ao processar pergunta: {str(e)}")