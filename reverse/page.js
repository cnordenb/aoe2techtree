const loadOriginalFile = loadJson;
const drawOriginalItem = drawItem;
const MARK_PICTURES = new Map([['required', '/img/check.png'], ['excluded', '/img/cross.png']]);
const drawnItems = new Map();
const parents = new Map();
let civTrees = null;

function loadCivTree(civName) {
    return new Promise((resolve) => loadOriginalFile(`../data/trees/${civName.toUpperCase()}.json`, resolve));
}

function loadFileOrMergedTree(file, callback) {
    if (file.startsWith('data/trees/')) {
        civTrees ??= Promise.all(Object.keys(data.civs).map(loadCivTree));
        civTrees.then((trees) => drawShownPart(trees, callback));
    } else {
        loadOriginalFile(`../${file}`, callback);
    }
}

function drawShownPart(trees, draw) {
    if (parents.size === 0) {
        draw(mergeTrees(trees));
        rememberLines();
    }
    draw(mergeTrees(trees.map(shownPartOf)));
    rememberLines();
}

function drawTree() {
    civ(Object.keys(data.civs)[0]);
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

function addCategoryBox(category, row) {
    const box = document.createElement('input');
    box.type = 'checkbox';
    box.ariaLabel = row.cells[0].textContent;
    box.checked = !hiddenCategories.has(category);
    box.disabled = category === 'common';
    box.addEventListener('change', () => {
        switchCategory(category);
        drawTree();
    });
    row.insertCell(4).append(box);
}

function fillColourKey() {
    const table = document.getElementById('key__table');
    table.replaceChildren();
    create_colour_key();
    CATEGORIES.forEach((category, position) => addCategoryBox(category, table.rows[position + 1]));
}

function showReversedTree() {
    drawTree();
    fillColourKey();
    fillBars();
}

loadJson = loadFileOrMergedTree;
drawItem = drawMarkableItem;
displayData = showReversedTree;
