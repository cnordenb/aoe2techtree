const MARK_FOLDER = new URL('../img/', document.currentScript.src).pathname;
const MARK_PICTURES = new Map([['required', `${MARK_FOLDER}check.png`], ['excluded', `${MARK_FOLDER}cross.png`]]);
const itemNameIds = new Map();
const parents = new Map();
let civilizations = [];

const itemOf = (nodeId) => nodeId.split('_', 2).join('_');

function createPicture(address, description) {
    const picture = document.createElement('img');
    picture.src = address;
    picture.alt = description;
    return picture;
}

function createEntry(control, address, description, nameId) {
    control.append(createPicture(address, description), data.strings[nameId].replaceAll('<br>', ' '));
    const entry = document.createElement('li');
    entry.append(control);
    return entry;
}

function createCivEntry({name, nameId, emblem}) {
    const link = document.createElement('a');
    link.href = `${window.location.search}#${name}`;
    return createEntry(link, emblem, '', nameId);
}

function listCivs() {
    const entries = civilizations
        .filter(({lists}) => fitsEveryMark(lists))
        .map(createCivEntry)
        .sort((a, b) => a.textContent.localeCompare(b.textContent, getCompareLocale()));
    document.getElementById('civcount').textContent = `${entries.length}/${civilizations.length}`;
    document.getElementById('civlist').replaceChildren(...entries);
    fitCivColumns();
}

function fitCivColumns() {
    const bar = document.getElementById('metainfo');
    const {classList} = document.getElementById('civlist');
    classList.remove('two-columns');
    classList.toggle('two-columns', bar.scrollHeight > bar.clientHeight);
}

function createMarkEntry(item, mark, picture) {
    const button = document.createElement('button');
    button.type = 'button';
    button.addEventListener('click', (event) => changeMark(event, item, () => marks.delete(item)));
    return createEntry(button, picture, mark, itemNameIds.get(item));
}

function createMarkEntries([mark, picture]) {
    return [...marks.keys()]
        .filter((item) => marks.get(item) === mark)
        .map((item) => createMarkEntry(item, mark, picture));
}

function fillBars() {
    listCivs();
    document.getElementById('filterlist').replaceChildren(...[...MARK_PICTURES].flatMap(createMarkEntries));
}

function rememberLines() {
    for (const [nodeId, parentIds] of parentConnections) {
        const item = itemOf(nodeId);
        parents.set(item, new Set([...parents.get(item) ?? [], ...parentIds.map(itemOf)]));
    }
}

function showMark(node) {
    const picture = MARK_PICTURES.get(marks.get(itemOf(node.id))) ?? null;
    SVG(node.querySelector('.mark')).attr('href', picture);
}

function changeMark(event, item, toggle) {
    event.preventDefault();
    toggle(item, parents);
    document.querySelectorAll('#root .node').forEach(showMark);
    fillBars();
}

function makeMarkable(nodeId, x, y, size) {
    SVG(`#${nodeId}`)
        .image()
        .addClass('mark')
        .size(size * 0.7, size * 0.7)
        .move(x + size * 0.15, y - size * 0.04);
    SVG(`#${nodeId}_overlay`)
        .front()
        .off('click')
        .on('click', (event) => changeMark(event, itemOf(nodeId), toggleRequired))
        .on('contextmenu', (event) => changeMark(event, itemOf(nodeId), toggleExcluded));
    showMark(document.getElementById(nodeId));
}

function toggleRightBar({currentTarget: button}) {
    button.ariaExpanded = button.ariaExpanded !== 'true';
}

function putLocaleInAddress(locale) {
    const address = new URL(window.location);
    address.searchParams.set('lng', locale);
    history.pushState({}, null, address);
}

setLocaleInUrl = putLocaleInAddress;
window.addEventListener('resize', fitCivColumns);
document.getElementById('rightbarbutton').addEventListener('click', toggleRightBar);
