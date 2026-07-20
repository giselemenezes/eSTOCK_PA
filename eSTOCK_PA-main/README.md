#  eSTOCK

Sistema Inteligente de Controle de Estoque desenvolvido para a disciplina **Tópicos Avançados em Ciência da Computação XI**.

O objetivo do eSTOCK é substituir o controle manual de estoque por uma plataforma moderna, centralizada e inteligente, permitindo o gerenciamento de produtos, fornecedores, pedidos e alertas, além da utilização de Inteligência Artificial para consultas em linguagem natural.


---

#  Sobre o Projeto

O eSTOCK foi desenvolvido para facilitar a gestão de estoque de pequenas e médias empresas.

O sistema centraliza todas as informações relacionadas ao estoque em um único ambiente, reduzindo erros operacionais e automatizando tarefas rotineiras.

Além das funcionalidades tradicionais de um sistema CRUD, o projeto incorpora um agente de Inteligência Artificial capaz de transformar perguntas em linguagem natural em consultas SQL sobre o banco de dados.

---

# ✨ Funcionalidades

## Produtos

- Cadastro
- Edição
- Exclusão
- Consulta
- Controle de estoque
- Controle de validade
- Código de barras

---

## Fornecedores

- Cadastro
- Consulta
- Atualização
- Exclusão
- Informações de contato
- Condições de pagamento

---

## Pedidos

- Geração de pedidos
- Aprovação
- Rejeição
- Histórico

---

## Alertas Inteligentes

- Estoque baixo
- Produtos próximos do vencimento
- Alta demanda

---

## IA Assistant

Perguntas em linguagem natural como:

```
Quais produtos estão vencendo?
```

```
Mostre os produtos com estoque abaixo do mínimo
```

```
Qual fornecedor possui mais produtos?
```

A IA converte automaticamente essas perguntas em SQL e retorna os resultados.

---

#  Autenticação

O sistema possui autenticação utilizando:

- JWT
- Hash de senha com bcrypt
- Controle de acesso

---

#  Interface

O frontend foi desenvolvido utilizando:

- HTML5
- CSS3
- JavaScript Vanilla

Interface moderna contendo:

- Dashboard
- Login
- Cadastro de usuários
- Cards
- Sidebar
- Responsividade
- Tema profissional

---

#  Tecnologias Utilizadas

## Frontend

- HTML5
- CSS3
- JavaScript

---

## Backend

- Python
- FastAPI
- SQLAlchemy
- Pydantic

---

## Banco de Dados

- PostgreSQL

---

## Inteligência Artificial

- OpenAI API

---

## Infraestrutura

- Docker
- Docker Compose

---

#  Estrutura do Projeto

```
eSTOCK
│
├── backend
│   ├── app
│   ├── requirements.txt
│   └── Dockerfile
│
├── frontend
│   ├── web
│   └── mobile
│
├── docker-compose.yml
│
└── README.md
```

---

#  Executando o Projeto

## 1 Clone o repositório

```bash
git clone https://github.com/SEU-USUARIO/eSTOCK.git
```

---

## 2 Entre na pasta

```bash
cd eSTOCK
```

---

## 3 Configure o arquivo .env

Exemplo:

```
DATABASE_URL=postgresql://eSTOCK_user:eSTOCK_password@postgres:5432/eSTOCK_db

OPENAI_API_KEY=sua_chave

SECRET_KEY=sua_chave_secreta
```

---

## 4 Execute com Docker

```bash
docker compose up --build
```

---

## Backend

```
http://localhost:8000
```

---

## Documentação da API

```
http://localhost:8000/docs
```

---

## Frontend

```
frontend/web/login.html
```

---

#  Endpoints Principais

## Produtos

```
GET /api/produtos

POST /api/produtos

PUT /api/produtos/{id}

DELETE /api/produtos/{id}
```

---

## Fornecedores

```
GET /api/fornecedores

POST /api/fornecedores
```

---

## Pedidos

```
GET /api/pedidos

PUT /api/pedidos/{id}/status
```

---

## Alertas

```
GET /api/alertas/ativos

POST /api/alertas/verificar
```

---

## IA

```
POST /api/ia/perguntar
```

---

#  Arquitetura

```
Frontend

      │

      ▼

FastAPI

      │

      ▼

SQLAlchemy

      │

      ▼

PostgreSQL

      ▲

      │

OpenAI API
```

---

#  Benefícios

- Centralização das informações
- Redução de erros
- Controle de estoque
- Controle de validade
- Maior produtividade
- Automação de consultas
- Assistente inteligente

---

# 📚 Tecnologias

| Tecnologia | Uso |
|------------|-----|
| HTML | Interface |
| CSS | Estilização |
| JavaScript | Frontend |
| Python | Backend |
| FastAPI | API REST |
| SQLAlchemy | ORM |
| PostgreSQL | Banco |
| Docker | Containers |
| JWT | Login |
| OpenAI | IA |

---

#  Telas

- Login
- Cadastro
- Dashboard
- Produtos
- Fornecedores
- Pedidos
- Alertas
- Assistente IA

---

#  Desenvolvido por

**Gisele Menezes**

**Ingrid Ferreira**

Disciplina:

**Tópicos Avançados em Ciência da Computação XI**

2026
