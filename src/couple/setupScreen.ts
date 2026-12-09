import { h } from '../ui/dom';
import { segmented } from '../ui/widgets';
import {
  DEFAULT_COUPLE,
  HEAT_LEVELS,
  HEATS,
  LIMITS,
  loadCouple,
  PROPS,
  saveCouple,
  type Body,
  type CoupleSetup,
  type Heat,
  type LimitTag,
  type Partner,
  type Pronoun,
  type PropTag,
  type Words,
} from './setup';

export function renderSetupScreen(mount: HTMLElement, opts: { onDone: (couple: CoupleSetup) => void; firstVisit?: boolean }): void {
  let couple = loadCouple();

  const persist = () => {
    saveCouple(couple);
  };

  const partnerCard = (index: 0 | 1): HTMLElement => {
    const label = index === 0 ? 'You (Partner 1)' : 'Partner 2';
    const nameInput = h('input', {
      class: 'name-input',
      attrs: {
        type: 'text',
        maxlength: '20',
        placeholder: DEFAULT_COUPLE.partners[index].name,
        'aria-label': `${label} name`,
      },
    });
    nameInput.value = couple.partners[index].name;
    nameInput.addEventListener('input', () => {
      const cleaned = nameInput.value.slice(0, 20).trim();
      const next: [Partner, Partner] = [{ ...couple.partners[0] }, { ...couple.partners[1] }];
      next[index].name = cleaned || DEFAULT_COUPLE.partners[index].name;
      couple = { ...couple, partners: next };
      persist();
    });

    const bodySeg = segmented<Body>(
      'Body',
      [
        { value: 'penis', text: 'Has a penis' },
        { value: 'vulva', text: 'Has a vulva' },
      ],
      () => couple.partners[index].body,
      (v) => {
        const next: [Partner, Partner] = [{ ...couple.partners[0] }, { ...couple.partners[1] }];
        next[index].body = v;
        couple = { ...couple, partners: next };
        persist();
      },
    );

    const pronounSeg = segmented<Pronoun>(
      'Pronouns',
      [
        { value: 'he', text: 'he / him' },
        { value: 'she', text: 'she / her' },
        { value: 'they', text: 'they / them' },
      ],
      () => couple.partners[index].pronoun,
      (v) => {
        const next: [Partner, Partner] = [{ ...couple.partners[0] }, { ...couple.partners[1] }];
        next[index].pronoun = v;
        couple = { ...couple, partners: next };
        persist();
      },
    );

    return h(
      'section',
      { class: 'panel us-partner' },
      h('h3', { class: 'sub', text: label }),
      h('label', { class: 'field' }, h('span', { class: 'field-label', text: 'Name' }), nameInput),
      bodySeg,
      pronounSeg,
    );
  };

  // Max heat selector (4 big segmented options with colour + description)
  const heatGroup = h('div', { class: 'us-heats', attrs: { role: 'radiogroup', 'aria-label': 'Max heat level' } });
  const renderHeats = () => {
    heatGroup.replaceChildren(
      ...HEAT_LEVELS.map((lvl) => {
        const meta = HEATS[lvl];
        const on = couple.heat === lvl;
        const btn = h(
          'button',
          {
            class: `us-heat-opt${on ? ' on' : ''}`,
            attrs: { type: 'button', role: 'radio', 'aria-checked': String(on) },
            on: {
              click: () => {
                couple = { ...couple, heat: lvl as Heat };
                persist();
                renderHeats();
              },
            },
          },
          h('span', { class: 'us-heat-dot' }),
          h('span', { class: 'us-heat-body' }, h('span', { class: 'us-heat-title', text: meta.label }), h('span', { class: 'us-heat-desc', text: meta.desc })),
        );
        btn.style.setProperty('--heat', meta.color);
        return btn;
      }),
    );
  };
  renderHeats();

  const wordsSeg = segmented<Words>(
    'Words',
    [
      { value: 'tasteful', text: 'Tasteful', sub: 'penis · vulva · breasts' },
      { value: 'dirty', text: 'Dirty', sub: 'cock · pussy · tits' },
    ],
    () => couple.words,
    (v) => {
      couple = { ...couple, words: v };
      persist();
    },
  );

  const limitsBox = h('div', { class: 'us-chips', attrs: { role: 'group', 'aria-label': 'Hard limits' } });
  const renderLimits = () => {
    limitsBox.replaceChildren(
      ...LIMITS.map((item) => {
        const on = couple.limits.includes(item.id);
        return h(
          'button',
          {
            class: `us-chip${on ? ' on' : ''}`,
            attrs: { type: 'button', 'aria-pressed': String(on), title: item.desc },
            on: {
              click: () => {
                const next: LimitTag[] = on ? couple.limits.filter((t) => t !== item.id) : [...couple.limits, item.id];
                couple = { ...couple, limits: next };
                persist();
                renderLimits();
              },
            },
          },
          h('span', { class: 'us-chip-main', text: `${item.emoji} ${item.label}` }),
          h('span', { class: 'us-chip-desc', text: item.desc }),
        );
      }),
    );
  };
  renderLimits();

  const propsBox = h('div', { class: 'us-chips', attrs: { role: 'group', 'aria-label': 'Props available' } });
  const renderProps = () => {
    propsBox.replaceChildren(
      ...PROPS.map((item) => {
        const on = couple.props.includes(item.id);
        return h(
          'button',
          {
            class: `us-chip prop${on ? ' on' : ''}`,
            attrs: { type: 'button', 'aria-pressed': String(on), title: item.desc },
            on: {
              click: () => {
                const next: PropTag[] = on ? couple.props.filter((p) => p !== item.id) : [...couple.props, item.id];
                couple = { ...couple, props: next };
                persist();
                renderProps();
              },
            },
          },
          h('span', { class: 'us-chip-main', text: `${item.emoji} ${item.label}` }),
          h('span', { class: 'us-chip-desc', text: item.desc }),
        );
      }),
    );
  };
  renderProps();

  const safewordInput = h('input', {
    class: 'name-input',
    attrs: { type: 'text', maxlength: '20', placeholder: 'Red', 'aria-label': 'Safe word' },
  });
  safewordInput.value = couple.safeword;
  safewordInput.addEventListener('input', () => {
    couple = { ...couple, safeword: safewordInput.value.slice(0, 20).trim() || DEFAULT_COUPLE.safeword };
    persist();
  });

  const done = () => {
    persist();
    opts.onDone(couple);
  };

  const backBtn = h('button', { class: 'icon-btn', text: '←', attrs: { type: 'button', 'aria-label': 'Back' }, on: { click: done } });
  const saveBtn = h('button', { class: 'btn big primary', text: opts.firstVisit ? 'Save & continue' : 'Done', attrs: { type: 'button' }, on: { click: done } });

  const screen = h(
    'div',
    { class: 'screen us-screen' },
    h(
      'header',
      { class: 'mbar' },
      opts.firstVisit ? null : backBtn,
      h('div', { class: 'mbar-title' }, h('h2', { text: '💞 Us' }), h('div', { class: 'mbar-status', text: 'Your names, boundaries & preferences' })),
    ),
    h(
      'div',
      { class: 'us-body' },
      h('p', { class: 'us-consent', text: 'Anyone can skip any card or hit the safe word at any time.' }),
      h('div', { class: 'us-partners' }, partnerCard(0), partnerCard(1)),
      h('section', { class: 'panel' }, h('h3', { class: 'sub', text: 'Max heat' }), heatGroup, wordsSeg),
      h('section', { class: 'panel' }, h('h3', { class: 'sub', text: "Hard no's — never shown" }), limitsBox),
      h('section', { class: 'panel' }, h('h3', { class: 'sub', text: 'What we have tonight' }), propsBox),
      h(
        'section',
        { class: 'panel' },
        h('h3', { class: 'sub', text: 'Safe word' }),
        h('p', { class: 'dim us-safe-hint', text: 'Shown on the top bar during every game to pause immediately.' }),
        safewordInput,
      ),
      saveBtn,
    ),
  );

  mount.replaceChildren(screen);
}
