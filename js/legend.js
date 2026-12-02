import { PATHS } from './map.js';
import { FAMILIES, OTOMANGUEAN_GROUPS } from './map-layers.js';
import { FAMILY_LABELS, GROUP_LABELS, localizedLookup } from './language.js';
import { html, languageText } from './ui.js';

// collapsible map legend in the bottom-right corner, markup in index.html and styles in css/legend.css
// lists every marker color from js/map-layers.js, w/ Otomanguean's groups nested underneath it
// exports initLegend

const legendItem = ({ name, slug }, labels) => html`
    <span class="legend-item">
        <img class="legend-swatch" src="${PATHS.markers}/${slug}-plus.svg" width="18" height="18" alt="" aria-hidden="true">
        <span class="legend-label">${languageText(localizedLookup(name, labels))}</span>
    </span>
`;

function renderLegend(list) {
    const groups = html`
        <ul class="legend-sublist">
            ${OTOMANGUEAN_GROUPS.map((group) => html`<li>${legendItem(group, GROUP_LABELS)}</li>`)}
        </ul>
    `;

    list.innerHTML = String(html`${FAMILIES.map((family) => html`
        <li>
            ${legendItem(family, FAMILY_LABELS)}
            ${family.name === 'Otomanguean' ? groups : ''}
        </li>
    `)}`);
}

export function initLegend() {
    const container = document.querySelector('.map-legend');
    const toggle = document.getElementById('legend-toggle');
    const panel = document.getElementById('legend-panel');
    const list = document.getElementById('legend-list');
    if (!container || !toggle || !panel || !list) return;

    renderLegend(list);

    function setOpen(open) {
        panel.hidden = !open;
        toggle.setAttribute('aria-expanded', String(open));
    }

    toggle.addEventListener('click', () => setOpen(panel.hidden));

    container.addEventListener('keydown', (event) => {
        if (event.key !== 'Escape' || panel.hidden) return;
        setOpen(false);
        toggle.focus();
    });
}
