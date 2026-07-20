# 📦 eSTOCK - Sistema de Controle de Estoque

## Descrição
O eSTOCK é uma aplicação CRUD voltada para o domínio de controle de estoque em pequenos e médios mercados. A aplicação mantém uma base de dados relacional com produtos, fornecedores, pedidos e usuários, permitindo o cadastro de produtos via scanner de código de barras, o monitoramento de estoque em tempo real, a geração de alertas inteligentes (estoque baixo, produtos vencidos, alta demanda) e a preparação de pedidos automáticos com comparação de preços entre fornecedores.

A aplicação conta com um agente de IA (AIStockAgent) que converte perguntas em linguagem natural em consultas SQL, permitindo que o usuário obtenha informações do estoque sem escrever código.

## Funcionalidades
- ✅ **CRUD completo** de Produtos, Fornecedores, Pedidos e Usuários
- ✅ **Scanner de código de barras** para cadastro rápido via mobile
- ✅ **Alertas automáticos** (estoque baixo, produtos vencendo)
- ✅ **Agente de IA** (AIStockAgent) que converte linguagem natural em SQL
- ✅ **Sistema de autenticação** com dois perfis (Operador/Administrador)
- ✅ **Comparação de preços** entre fornecedores
- ✅ **Pedidos automáticos** com sugestão de compra
- ✅ **Interface web responsiva** para painel administrativo
- ✅ **Aplicação mobile complementar** para scanner

## Tecnologias Utilizadas

### Frontend
- **Web (painel principal)**: HTML/CSS e JS
- **Mobile (scanner complementar)**: HTML/CSS e JS, com biblioteca zxingcpp para leitura de código de barras
- **Interface de testes do agente de IA**: Streamlit (opcional)

### Backend / API
- Python com FastAPI
- SQLAlchemy (ORM)

### Banco de Dados
- PostgreSQL (produção)
- SQLite (prototipagem inicial)

### Agente de IA
- OpenAI SDK 1.54.3, modelo GPT-3.5
- Prompt engineering para conversão de linguagem natural em SQL

### Infraestrutura e Gestão
- GitHub (versionamento)
- Notion (gestão ágil / Scrum)
- python-dotenv (variáveis de ambiente)
- uvicorn (servidor ASGI)
- Docker e Docker Compose (containerização)

## Estrutura do Projeto