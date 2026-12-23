const loadOriginalFile = loadJson;
const drawOriginalItem = drawItem;
const MARK_PICTURES = new Map([['required', '/img/check.png'], ['excluded', '/img/cross.png']]);
const drawnItems = new Map();

function loadCivTree(civName) {
    return new Promise((resolve) => loadOriginalFile(`../data/trees/${civName.toUpperCase()}.json`, resolve));
}

function loadFileOrMergedTree(file, callback) {
    if (file.startsWith('data/trees/')) {
        Promise.all(Object.keys(data.civs).map(loadCivTree)).then(mergeTrees).then(callback);
    } else {
        loadOriginalFile(`../${file}`, callback);
    }
}

function createPicture(address, description) {
    const picture = document.createElement('img');
    picture.src = address;
    picture.alt = description;
    return picture;
}

function createCivEntry(civName) {
    const logo = createPicture(`/img/Civs/${civName.toLowerCase()}.png`, '');
    const entry = document.createElement('li');
    entry.append(logo, data.strings[data.civs[civName].name_string_id]);
    return entry;
}

function listCivs() {
    const entries = Object.keys(data.civs)
        .filter((civName) => fitsEveryMark(data.civs[civName]))
        .map(createCivEntry)
        .sort((a, b) => a.textContent.localeCompare(b.textContent, getCompareLocale()));
    document.getElementById('civlist').replaceChildren(...entries);
}

function createItemEntry(item) {
    const {use_type: kind, picture_index: number, name_string_id: name} = drawnItems.get(item);
    const entry = document.createElement('li');
    entry.append(createPicture(`/img/${kind}/${number}.png`, formatName(data.strings[name])));
    return entry;
}

function createFilterColumn([mark, picture]) {
    const items = [...marks.keys()].filter((item) => marks.get(item) === mark);
    const list = document.createElement('ul');
    list.append(...items.map(createItemEntry));
    const column = document.createElement('div');
    column.append(createPicture(picture, mark), list);
    return column;
}

function fillBars() {
    listCivs();
    document.getElementById('filterlist').replaceChildren(...[...MARK_PICTURES].map(createFilterColumn));
}

const itemOf = (nodeId) => nodeId.split('_', 2).join('_');

function parentsByItem() {
    const parents = new Map();
    for (const [nodeId, parentIds] of parentConnections) {
        const item = itemOf(nodeId);
        parents.set(item, [...parents.get(item) ?? [], ...parentIds.map(itemOf)]);
    }
    return parents;
}

function showMark(node) {
    const picture = MARK_PICTURES.get(marks.get(itemOf(node.id))) ?? null;
    SVG(node.querySelector('.mark')).attr('href', picture);
}

function changeMark(event, item, toggle) {
    event.preventDefault();
    toggle(item, parentsByItem());
    document.querySelectorAll('#root .node').forEach(showMark);
    fillBars();
}

function drawMarkableItem(node, elementHeight, treeHeight, draw) {
    drawOriginalItem(node, elementHeight, treeHeight, draw);
    drawnItems.set(itemOf(node.id), node);
    SVG(`#${node.id}`)
        .image()
        .addClass('mark')
        .size(elementHeight * 0.7, elementHeight * 0.7)
        .move(node.x + elementHeight * 0.15, node.y - elementHeight * 0.04);
    SVG(`#${node.id}_overlay`)
        .front()
        .off('click')
        .on('click', (event) => changeMark(event, itemOf(node.id), toggleRequired))
        .on('contextmenu', (event) => changeMark(event, itemOf(node.id), toggleExcluded));
    showMark(document.getElementById(node.id));
}

function showReversedTree() {
    civ(Object.keys(data.civs)[0]);
    document.getElementById('key__table').replaceChildren();
    create_colour_key();
    fillBars();
}

loadJson = loadFileOrMergedTree;
drawItem = drawMarkableItem;
displayData = showReversedTree;
