# 💸 FinFlow — Controle Financeiro

App web de controle financeiro pessoal construído com React + Vite + TypeScript + Tailwind CSS.

---

## 🚀 Como rodar localmente

### 1. Instale as dependências
Abra o terminal dentro da pasta `finflow` e execute:

```bash
npm install
```

### 2. Inicie o servidor de desenvolvimento
```bash
npm run dev
```

Acesse **http://localhost:5173** no navegador. ✅

---

## 🏗️ Estrutura do projeto

```
finflow/
├── public/
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── Sidebar.tsx          # Navegação lateral
│   │   ├── Dashboard.tsx        # Página principal com gráficos
│   │   ├── Transactions.tsx     # Listagem e filtros de transações
│   │   ├── Categories.tsx       # Gerenciamento de categorias
│   │   ├── TransactionModal.tsx # Modal de criar/editar transação
│   │   └── CategoryModal.tsx    # Modal de criar categoria
│   ├── hooks/
│   │   └── useFinance.ts        # Hook central com todo o estado
│   ├── types/
│   │   └── index.ts             # Tipagens TypeScript
│   ├── utils/
│   │   └── index.ts             # Funções utilitárias e dados padrão
│   ├── App.tsx                  # Componente raiz
│   ├── main.tsx                 # Entry point
│   └── index.css                # Estilos globais + Tailwind
├── index.html
├── package.json
├── tailwind.config.js
├── vite.config.ts
└── tsconfig.json
```

---

## 🛠️ Stack utilizado

| Tecnologia        | Função                              |
|-------------------|-------------------------------------|
| **React 18**      | Interface reativa por componentes   |
| **Vite**          | Build e dev server ultrarrápido     |
| **TypeScript**    | Tipagem estática, evita bugs        |
| **Tailwind CSS**  | Estilização com classes utilitárias |
| **Recharts**      | Gráficos de barras e pizza          |
| **Lucide React**  | Ícones modernos                     |

---

## ✨ Funcionalidades

- **Dashboard** com cards de resumo, gráfico de barras e pizza
- **Filtros de data**: Este mês, mês anterior, 3/6 meses, este ano, tudo e intervalo customizado
- **Transações**: criar, editar, excluir com filtros por tipo, categoria, mês e texto
- **Categorias**: criar com emoji e cor customizada, excluir
- **Persistência**: todos os dados ficam salvos no `localStorage`

---

## 🌐 Deploy gratuito na Vercel

1. Crie uma conta em **vercel.com**
2. Instale a CLI: `npm install -g vercel`
3. Dentro da pasta do projeto: `vercel`
4. Siga as instruções — em 1 minuto o app está no ar com HTTPS! 🎉

---

## 📦 Build para produção

```bash
npm run build
```

Os arquivos otimizados ficam na pasta `dist/`.
