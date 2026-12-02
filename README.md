# Quadro

Quadro é um quadro Kanban no navegador, no estilo do Trello. Dá para ter vários quadros, colunas e cartões, arrastar o trabalho entre as colunas e guardar tudo neste navegador. A interface está em português do Brasil.

O mesmo produto está implementado três vezes, lado a lado, para comparar Angular, React e Vue com o mesmo visual e as mesmas funções:

| Pasta | Stack |
| --- | --- |
| [`angular/`](angular/) | Angular 22, componentes standalone, signals, Angular CDK |
| [`react/`](react/) | Vite, React 19 e TypeScript |
| [`vue/`](vue/) | Vite, Vue 3, Composition API e TypeScript |

As três usam Tailwind CSS 4. Cada pasta é um projeto independente e pode virar um projeto próprio na Vercel, com **Root Directory** igual ao nome da pasta.

Feito por [Gustavo Godoy](https://www.linkedin.com/in/gustavogodoy1994/), desenvolvedor front-end.

## O que dá para fazer

- Criar, renomear e excluir quadros. O último quadro permanece.
- Criar, renomear, reordenar e excluir colunas. Excluir a coluna leva os cartões.
- Cartões com título, descrição, etiquetas coloridas, data de entrega e prioridade (baixa, média, alta, urgente).
- Arrastar cartões dentro da coluna e entre colunas, e arrastar as próprias colunas. No toque, o arraste espera um instante para a rolagem continuar funcionando.
- Buscar por título ou descrição e filtrar por etiqueta. Com filtro ativo, a ordenação por arraste fica pausada para não embaralhar a ordem real.
- Abrir o cartão num diálogo, mover para outra coluna pelo teclado e excluir com confirmação.
- Modo escuro.
- Dados de exemplo na primeira visita e persistência em `localStorage` (`quadro.v1`). Se o dado salvo for inválido, o quadro de exemplo volta.
- Atalhos: `/` foca a busca, Escape fecha o diálogo ou o menu. O foco fica preso no diálogo e volta ao botão que o abriu.

## Telas

### Angular

![Quadro em Angular no desktop](docs/screenshots/angular-desktop.png)

![Quadro em Angular no celular](docs/screenshots/angular-mobile.png)

### React

![Quadro em React no desktop](docs/screenshots/react-desktop.png)

![Quadro em React no celular](docs/screenshots/react-mobile.png)

### Vue

![Quadro em Vue no desktop](docs/screenshots/vue-desktop.png)

![Quadro em Vue no celular](docs/screenshots/vue-mobile.png)

## Como rodar

É preciso Node.js 22. Em cada pasta:

```bash
cd angular
npm install
npm test
npm start
```

```bash
cd react
npm install
npm test
npm run dev
```

```bash
cd vue
npm install
npm test
npm run dev
```

Angular abre em `http://127.0.0.1:4200`. Vite escolhe a porta, em geral `5173` para o React e `5174` se o React já estiver no ar.

O build de produção é `npm run build` em cada pasta.

## Testes

`npm test`, dentro de cada pasta, roda a suíte daquela versão e termina sozinho. Não fica observando arquivo.

No Angular o comando é o `ng test` com o Vitest. No React e no Vue é o Vitest com a Testing Library, usando jsdom. A parte da regra não depende da tela: cria, renomeia, move e apaga quadro, coluna, cartão e etiqueta, filtra, classifica data e recusa `localStorage` vazio ou quebrado. A parte da tela abre o quadro de exemplo e faz o que uma pessoa faria: buscar sem achar nada, filtrar por etiqueta, criar cartão e coluna com nome vazio, editar no diálogo, confirmar ou cancelar uma exclusão, trocar o tema, usar `/` e Escape, e reabrir a página para ver se o dado ficou salvo.

Dá para rodar os três a partir da raiz:

```bash
npm test --prefix angular
npm test --prefix react
npm test --prefix vue
```

O lint do React é `npm run lint` na pasta `react`. Angular e Vue não têm script de lint; os três têm `npm run build`.

O GitHub Actions repete isso em cada push e pull request. O workflow instala as dependências, roda o lint onde ele existe, executa os testes e faz o build das três versões.

## Publicar na Vercel

Crie um projeto para cada pasta. Em **Root Directory**, use `angular`, `react` ou `vue`. Não use a raiz do repositório.

Cada pasta já traz:

- `package.json` com `"engines": { "node": "22.x" }`
- `vercel.json` com reescrita de SPA para `index.html`
- no Angular, `outputDirectory` em `dist/angular/browser`

O comando de build é `npm run build`.

## Como cada framework resolve a mesma coisa

A regra do quadro mora em funções puras (`board-state.ts` em cada app). A interface só chama essas funções. Os testes cobrem a regra e também a tela: quadros, colunas, cartões, etiquetas, filtro, datas, `localStorage` e os fluxos de quem usa o quadro.

| | Angular | React | Vue |
| --- | --- | --- | --- |
| Estado | Serviço `BoardStore` com `signal`, `computed` e `effect`. A detecção de mudanças é zoneless. O efeito grava o estado e alterna a classe `dark`. | `BoardProvider` com `useState`. Cada ação faz `setState` com a função pura. `useEffect` persiste e aplica o tema. | Composable `useBoard` com `ref` e `computed`. As ações trocam o `ref`. Um `watch` profundo grava no `localStorage`. |
| Arrastar | Angular CDK. A lista de colunas é horizontal (`cdkDropList`). Cada coluna tem uma lista vertical conectada às outras. A alça é `cdkDragHandle`, com atraso de 180 ms no toque. O CDK também move pelo teclado. | dnd-kit. `DndContext` e `SortableContext`, com sensores de mouse, toque e teclado. A alça usa `setActivatorNodeRef`. | vuedraggable, em cima do SortableJS. As colunas formam uma lista horizontal e os cartões compartilham o grupo `cards`. `forceFallback` segue o ponteiro, com atraso só no toque. O arraste altera os arrays reativos; o diálogo de mover cartão usa a função pura `moveCard`. |
| Componentes | Standalone, com `@if` e `@for`, templates ao lado da classe e o store injetado. | Funções que devolvem JSX: barra lateral, cabeçalho, quadro e diálogos. | Componentes de arquivo único com `<script setup>` e a Composition API. |
| Testes | `ng test` com Vitest. A regra fica em `board-state.spec.ts`; a tela sobe o app e percorre busca, diálogos, confirmação e estados vazios. | Vitest e Testing Library. A regra em `board-state.test.ts` e os fluxos da tela em `app.flows.test.tsx`. | Vitest e Testing Library. A regra em `board-state.test.ts` e os fluxos da tela em `app.flows.test.ts`. |
| Estilo | Tailwind CSS 4 com `@tailwindcss/postcss`. As cores mudam por variáveis em `.dark`. | Tailwind CSS 4 com `@tailwindcss/vite` e o mesmo CSS. | Tailwind CSS 4 com `@tailwindcss/vite` e o mesmo CSS. |
