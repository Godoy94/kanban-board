import { ComponentFixture, TestBed } from '@angular/core/testing';
import { App } from './app';
import { STORAGE_KEY, parseState } from './core/board-state';

let fixture: ComponentFixture<App> | null = null;

function nameOf(element: Element): string {
  return (element.getAttribute('aria-label') ?? element.textContent ?? '').replace(/\s+/g, ' ').trim();
}

function all(selector: string, root: ParentNode = document): HTMLElement[] {
  return [...root.querySelectorAll<HTMLElement>(selector)];
}

function button(name: string | RegExp, root: ParentNode = document): HTMLButtonElement {
  const found = all('button', root).find((element) => {
    const label = nameOf(element);
    return typeof name === 'string' ? label === name : name.test(label);
  });
  if (!(found instanceof HTMLButtonElement)) throw new Error(`botão não encontrado: ${name}`);
  return found;
}

function findButton(name: string | RegExp, root: ParentNode = document): HTMLButtonElement | null {
  try {
    return button(name, root);
  } catch {
    return null;
  }
}

function header(): HTMLElement {
  const element = document.querySelector('header');
  if (!(element instanceof HTMLElement)) throw new Error('cabeçalho não apareceu');
  return element;
}

function headerTitle(): HTMLButtonElement {
  const found = all('button', header()).find((element) => element.classList.contains('font-display'));
  if (!(found instanceof HTMLButtonElement)) throw new Error('título do quadro não apareceu');
  return found;
}

function boardButton(title: string): HTMLButtonElement {
  return button(new RegExp(`^${title}\\s*\\d+ cart`));
}

function columnSection(title: string): HTMLElement {
  const found = all('button').find((element) => {
    if (element.hasAttribute('aria-label')) return false;
    const label = nameOf(element);
    return /^\d/.test(label) && label.includes(title);
  });
  const section = found?.closest('section');
  if (!(section instanceof HTMLElement)) throw new Error(`coluna ${title} não apareceu`);
  return section;
}

function cardArticle(title: string): HTMLElement {
  const article = button(`Abrir cartão ${title}`).closest('article');
  if (!(article instanceof HTMLElement)) throw new Error(`cartão ${title} não apareceu`);
  return article;
}

function columnOrder(): string[] {
  return all('button')
    .filter((element) => !element.hasAttribute('aria-label') && /^\d/.test(nameOf(element)))
    .map((element) => nameOf(element));
}

function dialog(name: string): HTMLElement {
  const found = all('[role="dialog"]').find((element) => {
    const id = element.getAttribute('aria-labelledby');
    return (id ? document.getElementById(id)?.textContent?.trim() : '') === name;
  });
  if (!(found instanceof HTMLElement)) throw new Error(`diálogo ${name} não apareceu`);
  return found;
}

function findDialog(name: string): HTMLElement | null {
  try {
    return dialog(name);
  } catch {
    return null;
  }
}

function field(label: string, root: ParentNode = document): HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement {
  const byAria = all('input, textarea, select', root).find((element) => element.getAttribute('aria-label') === label);
  if (byAria instanceof HTMLInputElement || byAria instanceof HTMLTextAreaElement || byAria instanceof HTMLSelectElement) {
    return byAria;
  }
  const labelElement = all('label', root).find((element) => nameOf(element) === label);
  const id = labelElement?.getAttribute('for');
  const control = id ? root.querySelector(`#${CSS.escape(id)}`) : null;
  if (control instanceof HTMLInputElement || control instanceof HTMLTextAreaElement || control instanceof HTMLSelectElement) {
    return control;
  }
  throw new Error(`campo ${label} não apareceu`);
}

function paragraphs(text: string, root: ParentNode = document): HTMLElement[] {
  return all('p', root).filter((element) => element.textContent?.replace(/\s+/g, ' ').trim() === text);
}

async function settle() {
  fixture?.detectChanges();
  await fixture?.whenStable();
  await new Promise((resolve) => setTimeout(resolve, 0));
  fixture?.detectChanges();
}

async function mount(keepStorage = false): Promise<ComponentFixture<App>> {
  if (!keepStorage) localStorage.clear();
  await TestBed.configureTestingModule({ imports: [App] }).compileComponents();
  fixture = TestBed.createComponent(App);
  await settle();
  return fixture;
}

async function click(element: HTMLElement) {
  element.click();
  await settle();
}

async function fill(element: HTMLInputElement | HTMLTextAreaElement, value: string) {
  element.value = value;
  element.dispatchEvent(new Event('input', { bubbles: true }));
  await settle();
}

async function blur(element: HTMLElement) {
  element.dispatchEvent(new FocusEvent('blur'));
  await settle();
}

async function key(target: EventTarget, value: string) {
  const event = new KeyboardEvent('keydown', { key: value, bubbles: true, cancelable: true });
  target.dispatchEvent(event);
  await settle();
  return event;
}

afterEach(() => {
  fixture?.destroy();
  fixture = null;
  TestBed.resetTestingModule();
  document.body.innerHTML = '';
  document.documentElement.className = '';
  document.body.style.overflow = '';
  localStorage.clear();
});

describe('uso do quadro', () => {
  it('mostra o quadro de exemplo, a contagem e o cartão atrasado', async () => {
    await mount();
    expect(headerTitle().textContent).toContain('Lançamento do site');
    expect(header().textContent).toContain('13 cartões');
    expect(boardButton('Rotina da semana').textContent).toContain('4 cartões');
    for (const title of ['Ideias', 'A fazer', 'Em progresso', 'Revisão', 'Pronto']) {
      expect(columnSection(title)).toBeTruthy();
    }
    expect(button('Abrir cartão Entrevistar quem usa o quadro')).toBeTruthy();
    expect(cardArticle('Revisar o arraste entre colunas').textContent).toContain('Atrasado');
    expect(document.body.textContent).toContain('Versão Angular');
  });

  it('busca sem resultado mostra o vazio e a limpeza devolve os cartões', async () => {
    await mount();
    const search = field('Buscar cartões') as HTMLInputElement;
    await fill(search, 'zzzz');
    expect(header().textContent).toContain('0 de 13 cartões');
    expect(paragraphs('Nada por aqui').length).toBeGreaterThan(0);
    expect(document.body.textContent).toContain('ordenação fica pausada');
    expect(button(/Arrastar coluna/, columnSection('Ideias')).disabled).toBe(true);
    await click(button('Limpar filtros'));
    expect(search.value).toBe('');
    expect(paragraphs('Nada por aqui')).toHaveLength(0);
    expect(button('Abrir cartão Entrevistar quem usa o quadro')).toBeTruthy();
  });

  it('espaço em branco não filtra e a busca também olha a descrição', async () => {
    await mount();
    const search = field('Buscar cartões') as HTMLInputElement;
    await fill(search, '   ');
    expect(document.body.textContent).not.toContain('ordenação fica pausada');
    expect(button('Abrir cartão Entrevistar quem usa o quadro')).toBeTruthy();

    await fill(search, 'fraunces');
    expect(header().textContent).toContain('1 de 13 cartões');
    expect(button('Abrir cartão Escolher paleta e tipografia')).toBeTruthy();
    expect(findButton('Abrir cartão Entrevistar quem usa o quadro')).toBeNull();
    expect(paragraphs('Nada por aqui', columnSection('Ideias'))).toHaveLength(1);
  });

  it('filtra por etiqueta, pausa o arraste e volta ao soltar o filtro', async () => {
    await mount();
    const bug = button('Bug');
    expect(bug.getAttribute('aria-pressed')).toBe('false');
    await click(bug);
    expect(bug.getAttribute('aria-pressed')).toBe('true');
    expect(document.body.textContent).toContain('ordenação fica pausada');
    expect(button('Abrir cartão Revisar o arraste entre colunas')).toBeTruthy();
    expect(findButton('Abrir cartão Entrevistar quem usa o quadro')).toBeNull();
    expect(button(/Arrastar cartão/, cardArticle('Revisar o arraste entre colunas')).disabled).toBe(true);
    await click(bug);
    expect(bug.getAttribute('aria-pressed')).toBe('false');
    expect(document.body.textContent).not.toContain('ordenação fica pausada');
    expect(button(/Arrastar cartão/, cardArticle('Revisar o arraste entre colunas')).disabled).toBe(false);
  });

  it('não cria cartão sem título e o cancelar desiste do rascunho', async () => {
    await mount();
    const ideias = columnSection('Ideias');
    await click(button('Adicionar cartão', ideias));
    await fill(field('Título do cartão', ideias) as HTMLInputElement, '   ');
    await click(button('Adicionar', ideias));
    expect(field('Título do cartão', ideias)).toBeTruthy();
    expect(all('button', ideias).filter((element) => nameOf(element).startsWith('Abrir cartão'))).toHaveLength(2);

    await fill(field('Título do cartão', ideias) as HTMLInputElement, 'Rascunho');
    await click(button('Cancelar', ideias));
    expect(findButton('Abrir cartão Rascunho', ideias)).toBeNull();
    expect(button('Adicionar cartão', ideias)).toBeTruthy();
  });

  it('adiciona um cartão na coluna escolhida', async () => {
    await mount();
    const ideias = columnSection('Ideias');
    await click(button('Adicionar cartão', ideias));
    await fill(field('Título do cartão', ideias) as HTMLInputElement, '  Revisar contrato  ');
    await click(button('Adicionar', ideias));
    expect(button('Abrir cartão Revisar contrato', ideias)).toBeTruthy();
    expect(header().textContent).toContain('14 cartões');
  });

  it('não cria coluna sem nome e a coluna nova nasce vazia', async () => {
    await mount();
    await click(button('Nova coluna'));
    await click(button('Adicionar coluna'));
    expect(field('Nome da coluna')).toBeTruthy();

    await fill(field('Nome da coluna') as HTMLInputElement, '   ');
    await click(button('Adicionar coluna'));
    expect(field('Nome da coluna')).toBeTruthy();

    await fill(field('Nome da coluna') as HTMLInputElement, 'Bloqueado');
    await click(button('Adicionar coluna'));
    expect(paragraphs('Nenhum cartão ainda', columnSection('Bloqueado'))).toHaveLength(1);
    expect(document.getElementById('nova-coluna')).toBeNull();
  });

  it('renomeia o quadro, ignora nome vazio e desiste com Escape', async () => {
    await mount();
    await click(headerTitle());
    const input = field('Nome do quadro', header()) as HTMLInputElement;
    await fill(input, '');
    await blur(input);
    expect(headerTitle().textContent).toContain('Lançamento do site');

    await click(headerTitle());
    const renaming = field('Nome do quadro', header()) as HTMLInputElement;
    await fill(renaming, 'Site novo');
    renaming.form?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await settle();
    expect(headerTitle().textContent).toContain('Site novo');
    expect(boardButton('Site novo').textContent).toContain('13 cartões');

    await click(button('Renomear quadro Site novo'));
    const rename = field('Renomear quadro Site novo') as HTMLInputElement;
    await fill(rename, 'Não vale');
    await key(rename, 'Escape');
    expect(headerTitle().textContent).toContain('Site novo');

    await click(button('Renomear quadro Site novo'));
    const again = field('Renomear quadro Site novo') as HTMLInputElement;
    await fill(again, 'Lançamento');
    again.form?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await settle();
    expect(headerTitle().textContent).toContain('Lançamento');
  });

  it('troca de quadro, recusa quadro sem nome e cria um quadro vazio', async () => {
    await mount();
    expect(all('button').filter((element) => /\d+ cartões$/.test(nameOf(element)))).toHaveLength(2);
    await click(button('Adicionar quadro'));
    expect(all('button').filter((element) => /\d+ cartões$/.test(nameOf(element)))).toHaveLength(2);

    await click(boardButton('Rotina da semana'));
    expect(headerTitle().textContent).toContain('Rotina da semana');
    expect(button('Abrir cartão Revisar os quadros abertos')).toBeTruthy();
    expect(findButton('Abrir cartão Entrevistar quem usa o quadro')).toBeNull();
    expect(columnSection('Hoje')).toBeTruthy();

    await fill(field('Nome do quadro') as HTMLInputElement, '  Pessoal  ');
    await click(button('Adicionar quadro'));
    expect(headerTitle().textContent).toContain('Pessoal');
    expect(header().textContent).toContain('0 cartões');
    expect(paragraphs('Nenhum cartão ainda')).toHaveLength(3);
    for (const title of ['A fazer', 'Em progresso', 'Pronto']) expect(columnSection(title)).toBeTruthy();
    expect(findButton('Abrir cartão Revisar os quadros abertos')).toBeNull();
  });

  it('edita o cartão, restaura título vazio e anuncia as etiquetas', async () => {
    await mount();
    await click(button('Abrir cartão Experimentar um modo foco'));
    const card = dialog('Cartão');
    expect(card.textContent).toContain('Etiquetas deste cartão: Produto.');
    const title = field('Título', card) as HTMLInputElement;
    expect(document.activeElement).toBe(title);
    await fill(title, '');
    await blur(title);
    expect(title.value).toBe('Experimentar um modo foco');

    await fill(field('Descrição', card) as HTMLTextAreaElement, 'Só esta coluna na tela.');
    const urgent = all('input[type="radio"]', card).find((element) => element.closest('label')?.textContent?.includes('Urgente'));
    if (!(urgent instanceof HTMLInputElement)) throw new Error('prioridade urgente não apareceu');
    urgent.dispatchEvent(new Event('change', { bubbles: true }));
    await settle();
    await fill(field('Entrega', card) as HTMLInputElement, '2026-12-20');
    const bug = button(/Bug/, card);
    expect(bug.getAttribute('aria-pressed')).toBe('false');
    await click(bug);
    expect(button(/Bug/, dialog('Cartão')).getAttribute('aria-pressed')).toBe('true');
    await click(button('Concluir', dialog('Cartão')));
    expect(findDialog('Cartão')).toBeNull();

    const article = cardArticle('Experimentar um modo foco');
    expect(article.textContent).toContain('Só esta coluna na tela.');
    expect(article.textContent).toContain('Urgente');
    expect(article.textContent).toContain('20');
  });

  it('move o cartão para outra coluna pelo diálogo', async () => {
    await mount();
    await click(button('Abrir cartão Experimentar um modo foco'));
    const card = dialog('Cartão');
    const select = field('Mover para', card) as HTMLSelectElement;
    const option = [...select.options].find((item) => item.text.trim() === 'Pronto');
    if (!option) throw new Error('coluna Pronto não apareceu');
    select.value = option.value;
    select.dispatchEvent(new Event('change', { bubbles: true }));
    await settle();
    expect(findButton('Abrir cartão Experimentar um modo foco', columnSection('Ideias'))).toBeNull();
    expect(button('Abrir cartão Experimentar um modo foco', columnSection('Pronto'))).toBeTruthy();
  });

  it('tira a data atrasada e confirma antes de apagar o cartão', async () => {
    await mount();
    const title = 'Revisar o arraste entre colunas';
    expect(cardArticle(title).textContent).toContain('Atrasado');
    await click(button(`Abrir cartão ${title}`));
    const card = dialog('Cartão');
    expect((field('Entrega', card) as HTMLInputElement).value).toBe('2026-11-27');
    await click(button('Remover data', card));
    expect((field('Entrega', dialog('Cartão')) as HTMLInputElement).value).toBe('');

    await click(button('Excluir cartão', dialog('Cartão')));
    const confirm = dialog('Excluir cartão');
    expect(confirm.textContent).toContain(`Excluir o cartão “${title}”?`);
    expect(document.activeElement).toBe(button('Cancelar', confirm));
    await click(button('Cancelar', confirm));
    expect(findDialog('Excluir cartão')).toBeNull();
    expect(dialog('Cartão')).toBeTruthy();

    await click(button('Excluir cartão', dialog('Cartão')));
    await click(button('Excluir cartão', dialog('Excluir cartão')));
    expect(all('[role="dialog"]')).toHaveLength(0);
    expect(findButton(`Abrir cartão ${title}`)).toBeNull();
    expect(header().textContent).toContain('12 cartões');
  });

  it('excluir a coluna leva os cartões e avisa quantos saem', async () => {
    await mount();
    await click(boardButton('Rotina da semana'));
    await click(button('Excluir coluna', columnSection('Hoje')));
    const one = dialog('Excluir coluna');
    expect(one.textContent).toContain('1 cartão sai junto');
    await click(button('Cancelar', one));
    expect(columnSection('Hoje')).toBeTruthy();

    await click(boardButton('Lançamento do site'));
    await click(button('Excluir coluna', columnSection('Ideias')));
    const many = dialog('Excluir coluna');
    expect(many.textContent).toContain('Excluir a coluna “Ideias”? 2 cartões saem junto.');
    await click(button('Excluir coluna', many));
    expect(findButton(/Ideias/)).toBeNull();
    expect(findButton('Abrir cartão Entrevistar quem usa o quadro')).toBeNull();
    expect(header().textContent).toContain('11 cartões');
  });

  it('o último quadro não pode ser excluído', async () => {
    await mount();
    await click(button('Excluir quadro Rotina da semana'));
    const confirm = dialog('Excluir quadro');
    expect(confirm.textContent).toContain('Excluir o quadro “Rotina da semana”?');
    await click(button('Excluir quadro', confirm));
    expect(findButton(/Rotina da semana/)).toBeNull();
    expect(button('Excluir quadro Lançamento do site').disabled).toBe(true);
    await click(button('Excluir quadro Lançamento do site'));
    expect(all('[role="dialog"]')).toHaveLength(0);
    expect(headerTitle().textContent).toContain('Lançamento do site');
  });

  it('alterna o modo escuro e guarda a escolha', async () => {
    await mount();
    await click(button('Usar modo escuro'));
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(button('Usar modo claro')).toBeTruthy();
    expect(document.body.style.overflow).toBe('');
    fixture?.destroy();
    TestBed.resetTestingModule();

    await mount(true);
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    await click(button('Usar modo claro'));
    expect(document.documentElement.classList.contains('dark')).toBe(false);
  });

  it('a barra foca a busca e não rouba o foco de um campo ou de um diálogo', async () => {
    await mount();
    const shortcut = await key(document.body, '/');
    const search = field('Buscar cartões') as HTMLInputElement;
    expect(shortcut.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(search);

    search.focus();
    const typed = await key(search, '/');
    expect(typed.defaultPrevented).toBe(false);
    expect(document.activeElement).toBe(search);

    await click(button('Abrir cartão Experimentar um modo foco'));
    const title = field('Título', dialog('Cartão')) as HTMLInputElement;
    expect(document.activeElement).toBe(title);
    const inside = await key(title, '/');
    expect(inside.defaultPrevented).toBe(false);
    expect(document.activeElement).toBe(title);
    expect(document.body.style.overflow).toBe('hidden');
  });

  it('Escape fecha o diálogo da vez e o menu de etiquetas', async () => {
    await mount();
    await click(button('Abrir cartão Experimentar um modo foco'));
    await key(field('Título', dialog('Cartão')), 'Escape');
    expect(findDialog('Cartão')).toBeNull();

    await click(button('Etiquetas'));
    const labels = dialog('Etiquetas do quadro');
    expect(document.activeElement).toBe(field('Nome da etiqueta', labels));
    await key(field('Nome da etiqueta', labels), 'Escape');
    expect(findDialog('Etiquetas do quadro')).toBeNull();

    await click(button('Excluir quadro Rotina da semana'));
    await key(button('Cancelar', dialog('Excluir quadro')), 'Escape');
    expect(findDialog('Excluir quadro')).toBeNull();
    expect(boardButton('Rotina da semana')).toBeTruthy();
  });

  it('cria, renomeia e apaga etiquetas, e o quadro fica sem nenhuma', async () => {
    await mount();
    await click(button('Etiquetas'));
    const labels = () => dialog('Etiquetas do quadro');
    await click(button('Adicionar etiqueta', labels()));
    expect(findButton('Excluir etiqueta Infra', labels())).toBeNull();

    await fill(field('Nome da etiqueta', labels()) as HTMLInputElement, '   ');
    await click(button('Adicionar etiqueta', labels()));
    expect(findButton('Excluir etiqueta Infra', labels())).toBeNull();

    await click(button('Coral', labels()));
    await fill(field('Nome da etiqueta', labels()) as HTMLInputElement, 'Infra');
    await click(button('Adicionar etiqueta', labels()));
    expect(field('Renomear etiqueta Infra', labels())).toBeTruthy();
    expect(button('Infra').getAttribute('aria-pressed')).toBe('false');

    const created = field('Renomear etiqueta Infra', labels()) as HTMLInputElement;
    created.value = 'Plataforma';
    created.dispatchEvent(new FocusEvent('blur'));
    await settle();
    expect(field('Renomear etiqueta Plataforma', labels())).toBeTruthy();

    while (findButton(/^Excluir etiqueta/, labels())) {
      await click(button(/^Excluir etiqueta/, labels()));
    }
    expect(labels().textContent).toContain('Este quadro não tem etiquetas.');
    await click(button('Fechar', labels()));

    await click(button('Abrir cartão Experimentar um modo foco'));
    const card = dialog('Cartão');
    expect(card.textContent).toContain('Este quadro não tem etiquetas.');
    expect(card.textContent).toContain('Etiquetas deste cartão: nenhuma.');
  });

  it('renomeia a coluna, ignora nome vazio e move para a direita', async () => {
    await mount();
    expect(button('Mover para a esquerda', columnSection('Ideias')).disabled).toBe(true);
    await click(button(/^\d+\s*Ideias$/, columnSection('Ideias')));
    const name = field('Nome da coluna Ideias') as HTMLInputElement;
    await fill(name, '');
    await blur(name);
    expect(columnSection('Ideias')).toBeTruthy();

    await click(button(/^\d+\s*Ideias$/, columnSection('Ideias')));
    const again = field('Nome da coluna Ideias') as HTMLInputElement;
    await fill(again, 'Algum dia');
    again.form?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await settle();
    expect(columnSection('Algum dia')).toBeTruthy();

    await click(button('Mover para a direita', columnSection('A fazer')));
    const order = columnOrder();
    expect(order[0]).toContain('Algum dia');
    expect(order[1]).toContain('Em progresso');
    expect(order[2]).toContain('A fazer');
    expect(button('Mover para a direita', columnSection('Pronto')).disabled).toBe(true);
  });

  it('dado inválido no navegador volta o quadro de exemplo', async () => {
    localStorage.setItem(STORAGE_KEY, '{');
    await mount(true);
    expect(headerTitle().textContent).toContain('Lançamento do site');
    expect(button('Abrir cartão Entrevistar quem usa o quadro')).toBeTruthy();

    fixture?.destroy();
    TestBed.resetTestingModule();
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ theme: 'light', boards: [], activeBoardId: 'x' }));
    await mount(true);
    expect(button('Abrir cartão Montar a grade no celular')).toBeTruthy();
  });

  it('o que foi criado continua no navegador depois de abrir de novo', async () => {
    await mount();
    const ideias = columnSection('Ideias');
    await click(button('Adicionar cartão', ideias));
    await fill(field('Título do cartão', ideias) as HTMLInputElement, 'Revisar contrato');
    await click(button('Adicionar', columnSection('Ideias')));
    expect(button('Abrir cartão Revisar contrato')).toBeTruthy();
    const saved = parseState(localStorage.getItem(STORAGE_KEY));
    expect(saved?.boards[0]?.columns[0]?.cards.some((card) => card.title === 'Revisar contrato')).toBe(true);

    fixture?.destroy();
    TestBed.resetTestingModule();
    await mount(true);
    expect(button('Abrir cartão Revisar contrato')).toBeTruthy();
    expect(header().textContent).toContain('14 cartões');
  });
});
