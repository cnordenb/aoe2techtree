const loadOriginalFile = loadJson;
const drawOriginalItem = drawItem;
const MARK_PICTURES = new Map([['required', '/img/check.png'], ['excluded', '/img/cross.png']]);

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

function createCivEntry(civName) {
    const logo = document.createElement('img');
    logo.src = `/img/Civs/${civName.toLowerCase()}.png`;
    logo.alt = '';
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
    listCivs();
}

function drawMarkableItem(node, elementHeight, treeHeight, draw) {
    drawOriginalItem(node, elementHeight, treeHeight, draw);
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
    listCivs();
}

loadJson = loadFileOrMergedTree;
drawItem = drawMarkableItem;
displayData = showReversedTree;
