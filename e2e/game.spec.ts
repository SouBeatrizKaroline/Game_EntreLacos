import { test, expect } from '@playwright/test';

for (const [index, ending] of ['Conexão e Escuta Protegida', 'Limite Firme e Reparado', 'Obediência sob Tensão'].entries()) {
  test(`capítulo completo: ${ending}`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto('/');
    await page.getByRole('button', { name: 'Nova história', exact: true }).click();
    for (let step = 0; step < 7; step++) {
      await page.getByRole('group', { name: 'Opções de resposta' }).getByRole('button').first().click();
    }
    await expect(page.getByRole('dialog')).toBeVisible();
    const before = await page.evaluate(() => localStorage.getItem('entre_lacos_save_v1'));
    await page.keyboard.press('1');
    expect(await page.evaluate(() => localStorage.getItem('entre_lacos_save_v1'))).toBe(before);
    await page.getByRole('button', { name: 'Entendido, voltar ao jogo' }).click();
    await page.getByRole('group', { name: 'Opções de resposta' }).getByRole('button').nth(index).click();
    await page.getByRole('group', { name: 'Opções de resposta' }).getByRole('button').click();
    await expect(page.getByRole('heading', { name: 'Reflexão do Capítulo' })).toBeVisible();
    await page.getByRole('button', { name: /Posso ir com você/ }).click();
    await expect(page.getByText('Companhia no caminho')).toBeVisible();
    await expect(page.getByText(`Desfecho: ${ending}`, { exact: false })).toBeVisible();
    await page.reload();
    await page.getByRole('button', { name: 'Continuar', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Reflexão do Capítulo' })).toBeVisible();
    await expect(page.getByText('Companhia no caminho')).toBeVisible();
    await page.getByRole('button', { name: 'Experimentar outras escolhas' }).click();
    await expect(page.getByRole('button', { name: /Aguardar a resposta do outro lado/ })).toBeVisible();
    expect(errors).toEqual([]);
  });
}

test('revela texto, retoma progresso e aplica acessibilidade no celular', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Nova história', exact: true }).click();
  await page.getByRole('button', { name: 'Exibir texto completo imediatamente' }).click();
  const dialogue = page.locator('span[aria-hidden="true"]').filter({ hasText: 'Lia? Cheguei' });
  const fullText = await dialogue.textContent();
  await page.waitForTimeout(150);
  expect(await dialogue.textContent()).toBe(fullText);
  await page.keyboard.press('1');
  await page.reload();
  await page.getByRole('button', { name: 'Continuar', exact: true }).click();
  await expect(page.getByRole('button', { name: /Girar a maçaneta/ })).toBeVisible();
  await page.getByRole('button', { name: 'Abrir opções de acessibilidade e configurações' }).click();
  await page.getByRole('button', { name: 'Máximo', exact: true }).click();
  await page.getByRole('switch').first().click();
  await page.getByRole('button', { name: 'Salvar e fechar' }).click();
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).fontSize)).toBe('20.8px');
  expect(await page.locator('main').evaluate(el => getComputedStyle(el).backgroundColor)).toBe('rgb(0, 0, 0)');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test('save corrompido não impede iniciar', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('entre_lacos_save_v1', '{broken'));
  await page.goto('/');
  await page.getByRole('button', { name: 'Nova história', exact: true }).click();
  await expect(page.getByRole('group', { name: 'Opções de resposta' })).toBeVisible();
});

for (const [index, outcome] of ['Uma mensagem a quatro mãos', 'Um sinal na manga', 'Depois do jantar'].entries()) {
  test('continuidade entre os capítulos • ' + outcome, async ({ page }) => {
    await page.setViewportSize(index === 1 ? { width: 844, height: 390 } : { width: 390, height: 844 });
    await page.goto('/');
    const choose = (n: number) => page.getByRole('group', { name: 'Opções de resposta' }).getByRole('button').nth(n).click();
    const resume = async () => {
      await page.reload();
      await page.getByRole('button', { name: 'Continuar', exact: true }).click();
    };
    await page.getByRole('button', { name: 'Nova história', exact: true }).click();
    for (let step = 0; step < 7; step++) await choose(0);
    await page.getByRole('button', { name: 'Entendido, voltar ao jogo' }).click();
    await choose(index);
    await choose(0);
    await page.getByRole('button', { name: index === 0 ? /Se preferir escrever/ : /Posso ir com você/ }).click();
    await page.getByRole('button', { name: /Jogar capítulo 2/ }).click();
    await expect(page.getByText('Na volta da escola • Lia', { exact: true })).toBeVisible();
    await choose(0);
    await resume();
    await expect(page.getByRole('main').getByText(/Cozinha • Ao lado de Lia/)).toBeVisible();
    await choose(index === 0 ? 0 : 1);
    if (index === 1) {
      await choose(0); // reparação
      await page.getByRole('button', { name: /ensaiar no caminho/ }).click();
    }
    await choose(index === 0 ? 0 : 1);
    await choose(0);
    await expect(page.getByRole('heading', { name: 'Reflexão do Capítulo' })).toBeVisible();
    await resume();
    await expect(page.getByText(outcome, { exact: true }).first()).toBeVisible();
    await expect(page.getByRole('button', { name: /Jogar capítulo 2/ })).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    const save = await page.evaluate(() => JSON.parse(localStorage.getItem('entre_lacos_save_v1')!));
    expect(save.flags.doorEnding).toBeTruthy();
    expect(save.memories.filter((m: {id: string}) => m.id.startsWith('mem_morning_'))).toHaveLength(1);
    expect(save.currentEnding).toBe(['written_together', 'side_by_side', 'evening_promise'][index]);
  });
}

test('dupla no mesmo aparelho, cartas cobertas e progresso solo preservado', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Nova história', exact: true }).click();
  await page.getByRole('group', { name: 'Opções de resposta' }).getByRole('button').first().click();
  await page.reload();
  const read = () => page.evaluate(() => localStorage.getItem('entre_lacos_save_v1'));
  const save = await read();
  expect(save).toBeTruthy();
  const trigger = page.getByRole('button', { name: /Jogar juntos/ });
  await trigger.click();
  const dialog = page.getByRole('dialog', { name: 'Modo Família' });
  const click = (name: string | RegExp) => dialog.getByRole('button', { name, exact: typeof name === 'string' }).click();
  const fits = async () => expect(await dialog.evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
  const bird = dialog.getByRole('button', { name: 'Brincar com o pássaro de papel' });
  await bird.click();
  await expect(bird).toHaveAttribute('aria-pressed', 'true');
  await bird.press('Enter');
  await expect(bird).toHaveAttribute('aria-pressed', 'false');
  await click('Começar em dupla');
  await click('Ver carta de Alex');
  await expect(dialog.getByText(/primeira vez que Lia/)).toBeVisible();
  await page.evaluate(() => window.dispatchEvent(new Event('blur')));
  await expect(dialog.getByText(/primeira vez que Lia/)).toHaveCount(0);
  await click('Ver carta de Alex');
  await click(/Vamos copiar/);
  await expect(dialog.getByText(/Vamos copiar/)).toHaveCount(0);
  await click('Ver carta de Lia');
  await click('Passar sem mostrar uma fala');
  await expect(dialog.getByText(/Vamos copiar/)).toBeVisible();
  await expect(dialog.getByText(/Quero usar esse azul|rascunho|primeira vez que Lia/)).toHaveCount(0);
  await fits();
  await click(/Deixar o caminho/);
  await click('Próxima cena');
  // Chromium cannot change the host window bounds while it owns native fullscreen.
  await page.evaluate(async () => {
    if (document.fullscreenElement) await document.exitFullscreen();
    await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
  });
  await page.setViewportSize({ width: 844, height: 390 });
  for (const choice of [/Transformar o rasgo/, /Prender ao fio/]) {
    for (const seat of ['Alex', 'Lia']) {
      await click('Ver carta de ' + seat);
      await fits();
      await click('Passar sem mostrar uma fala');
    }
    await click(choice);
    await click(/Próxima cena|Ver o varal/);
  }
  await expect(dialog.getByText(/mapa ainda atravessa.*pena dourada.*gato do bilhete/)).toBeVisible();
  await click(/Trocar de papéis/);
  await click('Ver carta de Alex');
  await click('Sair');
  await click('Continuar jogando');
  await expect(dialog.getByText(/primeira vez que Lia/)).toHaveCount(0);
  await click('Sair');
  await click('Encerrar e voltar ao início');
  await expect(trigger).toBeFocused();
  expect(await read()).toEqual(save);
});

test('avisa sobre falha de gravação e recupera a escolha mais recente no celular', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/');
  await page.evaluate(() => {
    const original = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (key === 'entre_lacos_save_v1') throw new DOMException('Sem espaço', 'QuotaExceededError');
      original.call(this, key, value);
    };
    window.addEventListener('restore-storage', () => { Storage.prototype.setItem = original; }, { once: true });
  });
  await page.getByRole('button', { name: 'Nova história', exact: true }).click();
  const warning = page.getByText(/Alterações sem salvar/);
  await expect(warning).toBeVisible();
  await page.getByRole('button', { name: 'Exibir texto completo imediatamente' }).click();
  await page.keyboard.press('1');
  await expect(page.getByRole('button', { name: /Girar a maçaneta/ })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.evaluate(() => window.dispatchEvent(new Event('restore-storage')));
  await page.getByRole('button', { name: 'Tentar salvar' }).click();
  await expect(warning).toHaveCount(0);
  await page.reload();
  await page.getByRole('button', { name: 'Continuar', exact: true }).click();
  await expect(page.getByRole('button', { name: /Girar a maçaneta/ })).toBeVisible();
});

test('a nova história só substitui escolhas depois da confirmação', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/');
  const start = page.getByRole('button', { name: 'Nova história', exact: true });
  await start.click();
  await page.getByRole('group', { name: 'Opções de resposta' }).getByRole('button').first().click();
  await page.reload();
  const read = () => page.evaluate(() => localStorage.getItem('entre_lacos_save_v1'));
  const before = await read();
  expect(JSON.parse(before!).history).toHaveLength(1);
  await start.click();
  const keep = page.getByRole('button', { name: 'Manter minha história' });
  await expect(keep).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(start).toBeFocused();
  expect(await read()).toBe(before);
  await start.click();
  await keep.click();
  expect(await read()).toBe(before);
  await start.click();
  await page.getByRole('button', { name: 'Substituir e recomeçar' }).click();
  await expect(page.getByRole('group', { name: 'Opções de resposta' })).toBeVisible();
  expect(JSON.parse((await read())!).history).toHaveLength(0);
});

test('falha só na primeira leitura preserva a história ao começar outra', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Nova história', exact: true }).click();
  await page.getByRole('button', { name: 'Exibir texto completo imediatamente' }).click();
  await page.keyboard.press('1');
  await expect(page.getByRole('button', { name: /Girar a maçaneta/ })).toBeVisible();
  const key = 'entre_lacos_save_v1';
  const read = () => page.evaluate(k => localStorage.getItem(k), key);
  const prior = await read();
  expect(prior).toBeTruthy();
  await page.addInitScript(k => {
    if (sessionStorage.getItem('denied')) return;
    sessionStorage.setItem('denied','1');
    const get = Storage.prototype.getItem;
    Storage.prototype.getItem = function (name) {
      if (name === k) {
        Storage.prototype.getItem = get;
        throw new DOMException('Read denied', 'SecurityError');
      }
      return get.call(this, name);
    };
  }, key);
  await page.reload();
  await expect(page.getByText(/As novas escolhas ficam só nesta aba/)).toBeVisible();
  await page.getByRole('button', { name: 'Nova história', exact: true }).click();
  expect(await read()).toBe(prior);
  await page.reload();
  await page.getByRole('button', { name: 'Continuar', exact: true }).click();
  await expect(page.getByRole('button', { name: /Girar a maçaneta/ })).toBeVisible();
});
