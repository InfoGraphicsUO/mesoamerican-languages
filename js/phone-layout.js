// on phones the steps take the whole top of the map, so zoom, home, the in development notice, and the
// english/spanish switch move down to the bottom left, and back again when the screen gets wider
// css/main.css lays them out in the column there
// exports initPhoneLayout

const PHONE = window.matchMedia('(max-width: 600px)');

export function initPhoneLayout() {
    const bottom = document.getElementById('phone-controls');
    const mapControls = document.querySelector('.map-controls');
    const topBar = document.querySelector('.top-bar');
    if (!bottom || !mapControls || !topBar) return;

    // where each one goes back to on wider screens
    const homes = [mapControls, topBar].map((element) => ({
        element,
        parent: element.parentElement,
        next: element.nextElementSibling
    }));

    function place() {
        if (PHONE.matches) {
            bottom.append(mapControls, topBar);
        } else {
            homes.forEach(({ element, parent, next }) => parent.insertBefore(element, next));
        }
    }

    place();
    PHONE.addEventListener('change', place);
}
