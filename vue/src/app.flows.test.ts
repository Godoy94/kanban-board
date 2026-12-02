import { fireEvent, screen, waitFor, within } from '@testing-library/dom';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { STORAGE_KEY, parseState } from './state/board-state';

let unmountCurrent: (() => void) | null = null;

async function renderApp() {
  unmountCurrent?.();
  unmountCurrent = null;
  vi.resetModules();
  const { render } = await import('@testing-library/vue');
  const { default: App } = await import('./App.vue');
  const view = render(App);
  unmountCurrent = () => view.unmount();
  return view;
}

function setValue(element: Element, value: string) {
  if (!(element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement || element instanceof HTMLSelectElement)) {
    throw new Error('campo inválido');
  }
  element.value = value;
  element.dispatchEvent(new Event('input', { bubbles: true }));
  element.dispatchEvent(new Event('change', { bubbles: true }));
}

function header(): HTMLElement {
  const element = document.querySelector('header');
  if (!(element instanceof HTMLElement)) throw new Error('cabeçalho não apareceu');
  return element;
}

function headerTitle(): HTMLElement {
  return within(header()).getByRole('button', {
    name: (_name, element) => element?.classList.contains('font-display') ?? false,
  });
}

function boardButton(title: string): HTMLElement {
  return screen.getByRole('button', { name: new RegExp(`^${title}\\s*\\d+ cart`) });
}

function columnSection(title: string): HTMLElement {
  const button = screen.getByRole('button', {
    name: (name, element) => !element?.hasAttribute('aria-label') && /^\d/.test(name.trim()) && name.includes(title),
  });
  const section = button.closest('section');
  if (!(section instanceof HTMLElement)) throw new Error(`coluna ${title} não apareceu`);
  return section;
}

function cardArticle(title: string): HTMLElement {
  const article = screen.getByRole('button', { name: `Abrir cartão ${title}` }).closest('article');
  if (!(article instanceof HTMLElement)) throw new Error(`cartão ${title} não apareceu`);
  return article;
}

function columnOrder(): string[] {
  return screen
    .getAllByRole('button', {
      name: (name, element) => !element?.hasAttribute('aria-label') && /^\d/.test(name.trim()),
    })
    .map((element) => element.textContent?.replace(/\s+/g, ' ').trim() ?? '');
}

beforeEach(() => {
  localStorage.clear();
  document.documentElement.className = '';
  document.body.style.overflow = '';
});

afterEach(() => {
  unmountCurrent?.();
  unmountCurrent = null;
  document.body.innerHTML = '';
  localStorage.clear();
});

describe('uso do quadro', () => {
  it('mostra o quadro de exemplo, a contagem e o cartão atrasado', async () => {
    await renderApp();
    expect(headerTitle()).toHaveTextContent('Lançamento do site');
    expect(header()).toHaveTextContent('13 cartões');
    expect(boardButton('Rotina da semana')).toHaveTextContent('4 cartões');
    for (const title of ['Ideias', 'A fazer', 'Em progresso', 'Revisão', 'Pronto']) {
      expect(columnSection(title)).toBeInTheDocument();
    }
    expect(screen.getByRole('button', { name: 'Abrir cartão Entrevistar quem usa o quadro' })).toBeInTheDocument();
    expect(cardArticle('Revisar o arraste entre colunas')).toHaveTextContent('Atrasado');
    expect(screen.getByText('Versão Vue')).toBeInTheDocument();
  });

  it('busca sem resultado mostra o vazio e a limpeza devolve os cartões', async () => {
    const user = userEvent.setup();
    await renderApp();
    const search = screen.getByRole('textbox', { name: 'Buscar cartões' });
    await user.type(search, 'zzzz');
    expect(header()).toHaveTextContent('0 de 13 cartões');
    expect(screen.getAllByText('Nada por aqui').length).toBeGreaterThan(0);
    expect(screen.getByText(/ordenação fica pausada/i)).toBeInTheDocument();
    expect(within(columnSection('Ideias')).getByRole('button', { name: /Arrastar coluna/ })).toBeDisabled();
    await user.click(screen.getByRole('button', { name: 'Limpar filtros' }));
    expect(search).toHaveValue('');
    expect(screen.queryByText('Nada por aqui')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Abrir cartão Entrevistar quem usa o quadro' })).toBeInTheDocument();
  });

  it('espaço em branco não filtra e a busca também olha a descrição', async () => {
    const user = userEvent.setup();
    await renderApp();
    const search = screen.getByRole('textbox', { name: 'Buscar cartões' });
    await user.type(search, '   ');
    expect(screen.queryByText(/ordenação fica pausada/i)).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Abrir cartão Entrevistar quem usa o quadro' })).toBeInTheDocument();

    await user.clear(search);
    await user.type(search, 'fraunces');
    expect(header()).toHaveTextContent('1 de 13 cartões');
    expect(screen.getByRole('button', { name: 'Abrir cartão Escolher paleta e tipografia' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Abrir cartão Entrevistar quem usa o quadro' })).not.toBeInTheDocument();
    expect(within(columnSection('Ideias')).getByText('Nada por aqui')).toBeInTheDocument();
  });

  it('filtra por etiqueta, pausa o arraste e volta ao soltar o filtro', async () => {
    const user = userEvent.setup();
    await renderApp();
    const bug = screen.getByRole('button', { name: 'Bug' });
    expect(bug).toHaveAttribute('aria-pressed', 'false');
    await user.click(bug);
    expect(bug).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText(/ordenação fica pausada/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Abrir cartão Revisar o arraste entre colunas' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Abrir cartão Entrevistar quem usa o quadro' })).not.toBeInTheDocument();
    expect(within(cardArticle('Revisar o arraste entre colunas')).getByRole('button', { name: /Arrastar cartão/ })).toBeDisabled();
    await user.click(bug);
    expect(bug).toHaveAttribute('aria-pressed', 'false');
    expect(screen.queryByText(/ordenação fica pausada/i)).not.toBeInTheDocument();
    expect(within(cardArticle('Revisar o arraste entre colunas')).getByRole('button', { name: /Arrastar cartão/ })).toBeEnabled();
  });

  it('não cria cartão sem título e o cancelar desiste do rascunho', async () => {
    const user = userEvent.setup();
    await renderApp();
    const ideias = columnSection('Ideias');
    await user.click(within(ideias).getByRole('button', { name: 'Adicionar cartão' }));
    const draft = within(ideias).getByPlaceholderText('Título do cartão');
    await user.type(draft, '   ');
    await user.click(within(ideias).getByRole('button', { name: 'Adicionar' }));
    expect(within(ideias).getByPlaceholderText('Título do cartão')).toBeInTheDocument();
    expect(within(ideias).getAllByRole('button', { name: /Abrir cartão/ })).toHaveLength(2);

    await user.type(within(ideias).getByPlaceholderText('Título do cartão'), 'Rascunho');
    await user.click(within(ideias).getByRole('button', { name: 'Cancelar' }));
    expect(within(ideias).queryByRole('button', { name: 'Abrir cartão Rascunho' })).not.toBeInTheDocument();
    expect(within(ideias).getByRole('button', { name: 'Adicionar cartão' })).toBeInTheDocument();
  });

  it('adiciona um cartão na coluna escolhida', async () => {
    const user = userEvent.setup();
    await renderApp();
    const ideias = columnSection('Ideias');
    await user.click(within(ideias).getByRole('button', { name: 'Adicionar cartão' }));
    await user.type(within(ideias).getByPlaceholderText('Título do cartão'), '  Revisar contrato  ');
    await user.click(within(ideias).getByRole('button', { name: 'Adicionar' }));
    expect(within(ideias).getByRole('button', { name: 'Abrir cartão Revisar contrato' })).toBeInTheDocument();
    expect(within(ideias).queryByPlaceholderText('Título do cartão')).not.toBeInTheDocument();
    expect(header()).toHaveTextContent('14 cartões');
  });

  it('não cria coluna sem nome e a coluna nova nasce vazia', async () => {
    const user = userEvent.setup();
    await renderApp();
    await user.click(screen.getByRole('button', { name: 'Nova coluna' }));
    await user.click(screen.getByRole('button', { name: 'Adicionar coluna' }));
    expect(screen.getByLabelText('Nome da coluna')).toBeInTheDocument();

    await user.type(screen.getByLabelText('Nome da coluna'), '   ');
    await user.click(screen.getByRole('button', { name: 'Adicionar coluna' }));
    expect(screen.getByLabelText('Nome da coluna')).toBeInTheDocument();

    await user.type(screen.getByLabelText('Nome da coluna'), 'Bloqueado');
    await user.click(screen.getByRole('button', { name: 'Adicionar coluna' }));
    const blocked = columnSection('Bloqueado');
    expect(within(blocked).getByText('Nenhum cartão ainda')).toBeInTheDocument();
    expect(screen.queryByLabelText('Nome da coluna')).not.toBeInTheDocument();
  });

  it('renomeia o quadro, ignora nome vazio e desiste com Escape', async () => {
    const user = userEvent.setup();
    await renderApp();
    await user.click(headerTitle());
    const input = within(header()).getByRole('textbox', { name: 'Nome do quadro' });
    await user.clear(input);
    await user.tab();
    expect(headerTitle()).toHaveTextContent('Lançamento do site');

    await user.click(headerTitle());
    const renaming = within(header()).getByRole('textbox', { name: 'Nome do quadro' });
    await user.clear(renaming);
    await user.type(renaming, 'Site novo{Enter}');
    expect(headerTitle()).toHaveTextContent('Site novo');
    expect(boardButton('Site novo')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Renomear quadro Site novo' }));
    const rename = screen.getByRole('textbox', { name: 'Renomear quadro Site novo' });
    await user.clear(rename);
    await user.type(rename, 'Não vale');
    await user.keyboard('{Escape}');
    expect(headerTitle()).toHaveTextContent('Site novo');

    await user.click(screen.getByRole('button', { name: 'Renomear quadro Site novo' }));
    const again = screen.getByRole('textbox', { name: 'Renomear quadro Site novo' });
    await user.clear(again);
    await user.type(again, 'Lançamento{Enter}');
    expect(headerTitle()).toHaveTextContent('Lançamento');
  });

  it('troca de quadro, recusa quadro sem nome e cria um quadro vazio', async () => {
    const user = userEvent.setup();
    await renderApp();
    expect(screen.getAllByRole('button', { name: /\d+ cartões$/ })).toHaveLength(2);
    await user.click(screen.getByRole('button', { name: 'Adicionar quadro' }));
    expect(screen.getAllByRole('button', { name: /\d+ cartões$/ })).toHaveLength(2);

    await user.click(boardButton('Rotina da semana'));
    expect(headerTitle()).toHaveTextContent('Rotina da semana');
    expect(screen.getByRole('button', { name: 'Abrir cartão Revisar os quadros abertos' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Abrir cartão Entrevistar quem usa o quadro' })).not.toBeInTheDocument();
    expect(columnSection('Hoje')).toBeInTheDocument();

    await user.type(screen.getByPlaceholderText('Novo quadro'), '  Pessoal  ');
    await user.click(screen.getByRole('button', { name: 'Adicionar quadro' }));
    expect(headerTitle()).toHaveTextContent('Pessoal');
    expect(header()).toHaveTextContent('0 cartões');
    expect(screen.getAllByText('Nenhum cartão ainda')).toHaveLength(3);
    for (const title of ['A fazer', 'Em progresso', 'Pronto']) {
      expect(columnSection(title)).toBeInTheDocument();
    }
    expect(screen.queryByRole('button', { name: 'Abrir cartão Revisar os quadros abertos' })).not.toBeInTheDocument();
  });

  it('edita o cartão, restaura título vazio e anuncia as etiquetas', async () => {
    const user = userEvent.setup();
    await renderApp();
    await user.click(screen.getByRole('button', { name: 'Abrir cartão Experimentar um modo foco' }));
    const dialog = await screen.findByRole('dialog', { name: 'Cartão' });
    expect(dialog).toHaveTextContent('Etiquetas deste cartão: Produto.');
    const title = within(dialog).getByLabelText('Título');
    await waitFor(() => expect(title).toHaveFocus());
    await user.clear(title);
    fireEvent.blur(title);
    await waitFor(() => expect(title).toHaveValue('Experimentar um modo foco'));

    const description = within(dialog).getByLabelText('Descrição');
    await user.clear(description);
    await user.type(description, 'Só esta coluna na tela.');
    await user.click(within(dialog).getByRole('radio', { name: 'Urgente' }));
    setValue(within(dialog).getByLabelText('Entrega'), '2026-12-20');
    const bug = within(dialog).getByRole('button', { name: /Bug/ });
    expect(bug).toHaveAttribute('aria-pressed', 'false');
    await user.click(bug);
    expect(bug).toHaveAttribute('aria-pressed', 'true');
    await user.click(within(dialog).getByRole('button', { name: 'Concluir' }));
    expect(screen.queryByRole('dialog', { name: 'Cartão' })).not.toBeInTheDocument();

    const article = cardArticle('Experimentar um modo foco');
    expect(article).toHaveTextContent('Só esta coluna na tela.');
    expect(article).toHaveTextContent('Urgente');
    expect(article).toHaveTextContent('20');
  });

  it('move o cartão para outra coluna pelo diálogo', async () => {
    const user = userEvent.setup();
    await renderApp();
    await user.click(screen.getByRole('button', { name: 'Abrir cartão Experimentar um modo foco' }));
    const dialog = await screen.findByRole('dialog', { name: 'Cartão' });
    await user.selectOptions(within(dialog).getByLabelText('Mover para'), within(dialog).getByRole('option', { name: 'Pronto' }));
    expect(within(columnSection('Ideias')).queryByRole('button', { name: 'Abrir cartão Experimentar um modo foco' })).not.toBeInTheDocument();
    expect(within(columnSection('Pronto')).getByRole('button', { name: 'Abrir cartão Experimentar um modo foco' })).toBeInTheDocument();
    expect(within(dialog).getByLabelText('Mover para')).toHaveValue(
      (within(dialog).getByRole('option', { name: 'Pronto' }) as HTMLOptionElement).value,
    );
  });

  it('tira a data atrasada e confirma antes de apagar o cartão', async () => {
    const user = userEvent.setup();
    await renderApp();
    const title = 'Revisar o arraste entre colunas';
    expect(cardArticle(title)).toHaveTextContent('Atrasado');
    await user.click(screen.getByRole('button', { name: `Abrir cartão ${title}` }));
    const dialog = await screen.findByRole('dialog', { name: 'Cartão' });
    expect(within(dialog).getByLabelText('Entrega')).toHaveValue('2026-11-27');
    await user.click(within(dialog).getByRole('button', { name: 'Remover data' }));
    expect(within(dialog).getByLabelText('Entrega')).toHaveValue('');

    await user.click(within(dialog).getByRole('button', { name: 'Excluir cartão' }));
    const confirm = await screen.findByRole('dialog', { name: 'Excluir cartão' });
    expect(confirm).toHaveTextContent(`Excluir o cartão “${title}”?`);
    await waitFor(() => expect(within(confirm).getByRole('button', { name: 'Cancelar' })).toHaveFocus());
    await user.click(within(confirm).getByRole('button', { name: 'Cancelar' }));
    expect(screen.queryByRole('dialog', { name: 'Excluir cartão' })).not.toBeInTheDocument();
    expect(screen.getByRole('dialog', { name: 'Cartão' })).toBeInTheDocument();

    await user.click(within(screen.getByRole('dialog', { name: 'Cartão' })).getByRole('button', { name: 'Excluir cartão' }));
    await user.click(within(await screen.findByRole('dialog', { name: 'Excluir cartão' })).getByRole('button', { name: 'Excluir cartão' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: `Abrir cartão ${title}` })).not.toBeInTheDocument();
    expect(header()).toHaveTextContent('12 cartões');
  });

  it('excluir a coluna leva os cartões e avisa quantos saem', async () => {
    const user = userEvent.setup();
    await renderApp();
    await user.click(boardButton('Rotina da semana'));
    await user.click(within(columnSection('Hoje')).getByRole('button', { name: 'Excluir coluna' }));
    const one = await screen.findByRole('dialog', { name: 'Excluir coluna' });
    expect(one).toHaveTextContent('1 cartão sai junto');
    await user.click(within(one).getByRole('button', { name: 'Cancelar' }));
    expect(columnSection('Hoje')).toBeInTheDocument();

    await user.click(boardButton('Lançamento do site'));
    await user.click(within(columnSection('Ideias')).getByRole('button', { name: 'Excluir coluna' }));
    const many = await screen.findByRole('dialog', { name: 'Excluir coluna' });
    expect(many).toHaveTextContent('Excluir a coluna “Ideias”? 2 cartões saem junto.');
    await user.click(within(many).getByRole('button', { name: 'Excluir coluna' }));
    expect(screen.queryByRole('button', { name: /Ideias/ })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Abrir cartão Entrevistar quem usa o quadro' })).not.toBeInTheDocument();
    expect(header()).toHaveTextContent('11 cartões');
  });

  it('o último quadro não pode ser excluído', async () => {
    const user = userEvent.setup();
    await renderApp();
    await user.click(screen.getByRole('button', { name: 'Excluir quadro Rotina da semana' }));
    const confirm = await screen.findByRole('dialog', { name: 'Excluir quadro' });
    expect(confirm).toHaveTextContent('Excluir o quadro “Rotina da semana”?');
    await user.click(within(confirm).getByRole('button', { name: 'Excluir quadro' }));
    expect(screen.queryByRole('button', { name: /Rotina da semana/ })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Excluir quadro Lançamento do site' })).toBeDisabled();
    await user.click(screen.getByRole('button', { name: 'Excluir quadro Lançamento do site' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(headerTitle()).toHaveTextContent('Lançamento do site');
  });

  it('alterna o modo escuro e guarda a escolha', async () => {
    const user = userEvent.setup();
    await renderApp();
    await user.click(screen.getByRole('button', { name: 'Usar modo escuro' }));
    expect(document.documentElement).toHaveClass('dark');
    expect(screen.getByRole('button', { name: 'Usar modo claro' })).toBeInTheDocument();
    expect(document.body.style.overflow).toBe('');

    await renderApp();
    expect(document.documentElement).toHaveClass('dark');
    await user.click(screen.getByRole('button', { name: 'Usar modo claro' }));
    expect(document.documentElement).not.toHaveClass('dark');
  });

  it('a barra foca a busca e não rouba o foco de um campo ou de um diálogo', async () => {
    const user = userEvent.setup();
    await renderApp();
    await user.keyboard('/');
    const search = screen.getByRole('textbox', { name: 'Buscar cartões' });
    expect(search).toHaveFocus();
    await user.keyboard('/');
    expect(search).toHaveValue('/');
    await user.clear(search);

    await user.click(screen.getByRole('button', { name: 'Abrir cartão Experimentar um modo foco' }));
    const title = await screen.findByLabelText('Título');
    await waitFor(() => expect(title).toHaveFocus());
    await user.keyboard('/');
    expect(search).not.toHaveFocus();
    expect(title).toHaveValue('Experimentar um modo foco/');
    expect(document.body.style.overflow).toBe('hidden');
  });

  it('Escape fecha o diálogo da vez e o menu de etiquetas', async () => {
    const user = userEvent.setup();
    await renderApp();
    await user.click(screen.getByRole('button', { name: 'Abrir cartão Experimentar um modo foco' }));
    await screen.findByRole('dialog', { name: 'Cartão' });
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Etiquetas' }));
    const labels = await screen.findByRole('dialog', { name: 'Etiquetas do quadro' });
    await waitFor(() => expect(within(labels).getByLabelText('Nome da etiqueta')).toHaveFocus());
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Excluir quadro Rotina da semana' }));
    await screen.findByRole('dialog', { name: 'Excluir quadro' });
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(boardButton('Rotina da semana')).toBeInTheDocument();
  });

  it('cria, renomeia e apaga etiquetas, e o quadro fica sem nenhuma', async () => {
    const user = userEvent.setup();
    await renderApp();
    await user.click(screen.getByRole('button', { name: 'Etiquetas' }));
    const dialog = await screen.findByRole('dialog', { name: 'Etiquetas do quadro' });
    await user.click(within(dialog).getByRole('button', { name: 'Adicionar etiqueta' }));
    expect(within(dialog).queryByLabelText('Renomear etiqueta Infra')).not.toBeInTheDocument();

    await user.type(within(dialog).getByLabelText('Nome da etiqueta'), '   ');
    await user.click(within(dialog).getByRole('button', { name: 'Adicionar etiqueta' }));
    expect(within(dialog).queryByLabelText('Renomear etiqueta Infra')).not.toBeInTheDocument();

    await user.click(within(dialog).getByRole('button', { name: 'Coral' }));
    await user.type(within(dialog).getByLabelText('Nome da etiqueta'), 'Infra');
    await user.click(within(dialog).getByRole('button', { name: 'Adicionar etiqueta' }));
    const created = within(dialog).getByLabelText('Renomear etiqueta Infra');
    expect(created).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Infra' })).toHaveAttribute('aria-pressed', 'false');

    await user.clear(created);
    await user.type(created, 'Plataforma');
    fireEvent.blur(created);
    expect(await within(dialog).findByLabelText('Renomear etiqueta Plataforma')).toBeInTheDocument();

    const removals = within(dialog).getAllByRole('button', { name: /Excluir etiqueta/ });
    for (const button of removals) {
      await user.click(button);
    }
    expect(within(dialog).getByText('Este quadro não tem etiquetas.')).toBeInTheDocument();
    await user.click(within(dialog).getByRole('button', { name: 'Fechar' }));

    await user.click(screen.getByRole('button', { name: 'Abrir cartão Experimentar um modo foco' }));
    expect(await screen.findByRole('dialog', { name: 'Cartão' })).toHaveTextContent('Este quadro não tem etiquetas.');
    expect(screen.getByRole('dialog', { name: 'Cartão' })).toHaveTextContent('Etiquetas deste cartão: nenhuma.');
  });

  it('renomeia a coluna, ignora nome vazio e move para a direita', async () => {
    const user = userEvent.setup();
    await renderApp();
    expect(within(columnSection('Ideias')).getByRole('button', { name: 'Mover para a esquerda' })).toBeDisabled();
    await user.click(within(columnSection('Ideias')).getByRole('button', { name: /^Ideias$|^\d+\s*Ideias$/ }));
    await user.clear(screen.getByRole('textbox', { name: 'Nome da coluna Ideias' }));
    await user.keyboard('{Enter}');
    expect(columnSection('Ideias')).toBeInTheDocument();

    await user.click(within(columnSection('Ideias')).getByRole('button', { name: /^Ideias$|^\d+\s*Ideias$/ }));
    const again = screen.getByRole('textbox', { name: 'Nome da coluna Ideias' });
    await user.clear(again);
    await user.type(again, 'Algum dia{Enter}');
    expect(columnSection('Algum dia')).toBeInTheDocument();

    await user.click(within(columnSection('A fazer')).getByRole('button', { name: 'Mover para a direita' }));
    const order = columnOrder();
    expect(order[0]).toMatch(/Algum dia/);
    expect(order[1]).toMatch(/Em progresso/);
    expect(order[2]).toMatch(/A fazer/);
    expect(within(columnSection('Pronto')).getByRole('button', { name: 'Mover para a direita' })).toBeDisabled();
  });

  it('dado inválido no navegador volta o quadro de exemplo', async () => {
    localStorage.setItem(STORAGE_KEY, '{');
    await renderApp();
    expect(headerTitle()).toHaveTextContent('Lançamento do site');
    expect(screen.getByRole('button', { name: 'Abrir cartão Entrevistar quem usa o quadro' })).toBeInTheDocument();

    localStorage.setItem(STORAGE_KEY, JSON.stringify({ theme: 'light', boards: [], activeBoardId: 'x' }));
    await renderApp();
    expect(screen.getByRole('button', { name: 'Abrir cartão Montar a grade no celular' })).toBeInTheDocument();
  });

  it('o que foi criado continua no navegador depois de abrir de novo', async () => {
    const user = userEvent.setup();
    await renderApp();
    const ideias = columnSection('Ideias');
    await user.click(within(ideias).getByRole('button', { name: 'Adicionar cartão' }));
    await user.type(within(ideias).getByPlaceholderText('Título do cartão'), 'Revisar contrato');
    await user.click(within(ideias).getByRole('button', { name: 'Adicionar' }));
    expect(screen.getByRole('button', { name: 'Abrir cartão Revisar contrato' })).toBeInTheDocument();
    const saved = parseState(localStorage.getItem(STORAGE_KEY));
    expect(saved?.boards[0]?.columns[0]?.cards.some((card) => card.title === 'Revisar contrato')).toBe(true);

    await renderApp();
    expect(screen.getByRole('button', { name: 'Abrir cartão Revisar contrato' })).toBeInTheDocument();
    expect(header()).toHaveTextContent('14 cartões');
  });
});
