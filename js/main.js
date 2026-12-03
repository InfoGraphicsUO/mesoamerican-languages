import { initLanguageSwitch, initSiteLanguage, setLanguage } from './language.js';
import { ready } from './map.js';
import { addMapLayers } from './map-layers.js';
import { initInterpretersPanel } from './interpreters-panel.js';
import { loadSearchIndex } from './search-index.js';
import { initSearch } from './search.js';
import { createSearchFocus } from './search-focus.js';
import { initLanguageEstimate } from './language-estimate.js';
import { initRasterOverlay } from './raster-overlay.js';
import { initMatchesPanel } from './matches-panel.js';
import { initMapClick } from './map-click.js';
import { initLegend } from './legend.js';
import { initPhoneLayout } from './phone-layout.js';

// coordinates js files on site load
// three steps down the left: (1) search for a place or a language, typing suggests some to jump straight to,
// (2) pick a place then a language, or a language,
// (3) finding interpretation services
// or, (1) view interpreter coverage, (2) every interpreter, w/ no search in between
// clicking the map asks whether to list the spot's languages, yes starts a location search at step 2 w/ that spot

// the site opens in english, the switch in the top right (bottom left on phones) flips everything to spanish and back
// embedded on invisiblenomore.uoregon.edu, the site's own english/español buttons switch it too
setLanguage('en');
initLanguageSwitch(document.getElementById('language-switch'));
initSiteLanguage();
initLegend();
initPhoneLayout();

let view = null;

const layers = ready.then(async (readyView) => {
    view = readyView;
    return addMapLayers(view);
});

const searchIndex = layers.then(({ sites }) => loadSearchIndex(sites, view.spatialReference));
const languageEstimate = initLanguageEstimate();
Promise.all([ready, languageEstimate]).then(([readyView, estimate]) => {
    initRasterOverlay(readyView, estimate); // hidden, 1 2 3 4 shows the whole raster
}, () => {});

const searchFocus = layers.then((mapLayers) => createSearchFocus(view, mapLayers));

// search and the interpreters panel share the purple glow, so only the newest pick keeps it
const interpretersPanel = layers.then(({ siteGlow }) => initInterpretersPanel(view, siteGlow, {
    onSelect: () => searchFocus.then((focus) => focus.clearGlow(), () => {})
}));

const interpretersStep = document.getElementById('step-interpreters');

const matches = initMatchesPanel({
    index: searchIndex,
    estimate: languageEstimate,
    focus: searchFocus,
    center: () => view && [view.center.longitude, view.center.latitude],
    onPick: (pick) => {
        interpretersPanel.then((panel) => {
            panel.clear();
            panel.filter(pick);
            interpretersStep.hidden = false;
            interpretersStep.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        }, () => {});
    },
    onReset: () => {
        interpretersStep.hidden = true;
        interpretersPanel.then((panel) => panel.clear(), () => {});
    }
});

// coverage shows the full interpreter list right away, leaving it hides the list until a step 2 pick
function showCoverage() {
    interpretersStep.hidden = false;
    interpretersPanel.then((panel) => {
        panel.clear();
        panel.filter(null);
    }, () => {});
}

function hideCoverage() {
    interpretersStep.hidden = true;
    interpretersPanel.then((panel) => panel.clear(), () => {});
}

const search = initSearch({
    index: searchIndex,
    center: () => view && [view.center.longitude, view.center.latitude],
    onSubmit: (query, mode) => matches.search(query, mode),
    onChoose: (result, mode) => matches.choose(result, mode),
    onClear: () => {
        matches.clear();
        searchFocus.then((focus) => focus.clear(), () => {});
    },
    onModeChange: (mode, previous) => {
        if (mode === 'coverage') showCoverage();
        else if (previous === 'coverage') hideCoverage();
    }
});

layers.then((mapLayers) => initMapClick(view, mapLayers, {
    onConfirm: (spot) => {
        search.startFromMap();
        matches.pickOnMap(spot);
    }
}), () => {});

layers.catch((error) => console.error('Unable to add map layers:', error));
interpretersPanel.catch((error) => console.error('Unable to load interpreters panel:', error));
languageEstimate.catch((error) => console.error('Unable to load language estimates:', error));
searchIndex.catch((error) => console.error('Unable to build the search index:', error));
searchFocus.catch((error) => console.error('Unable to connect search to the map:', error));
