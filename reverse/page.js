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

function createEntry(control, address, description, nameId) {
    control.append(createPicture(address, description), formatName(data.strings[nameId]));
    const entry = document.createElement('li');
    entry.append(control);
    return entry;
}

function createCivEntry(civName) {
    const link = document.createElement('a');
    link.href = `../${window.location.search}#${civName}`;
    return createEntry(link, `/img/Civs/${civName.toLowerCase()}.png`, '', data.civs[civName].name_string_id);
}

function listCivs() {
    const civNames = Object.keys(data.civs);
    const entries = civNames
        .filter((civName) => fitsEveryMark(data.civs[civName]))
        .map(createCivEntry)
        .sort((a, b) => a.textContent.localeCompare(b.textContent, getCompareLocale()));
    document.getElementById('civcount').textContent = `${entries.length}/${civNames.length}`;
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
    return createEntry(button, picture, mark, drawnItems.get(item).name_string_id);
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

function toggleRightBar({currentTarget: button}) {
    button.ariaExpanded = button.ariaExpanded !== 'true';
}

function showReversedTree() {
    drawTree();
    fillColourKey();
    fillBars();
}

loadJson = loadFileOrMergedTree;
drawItem = drawMarkableItem;
displayData = showReversedTree;
window.addEventListener('resize', fitCivColumns);
document.getElementById('rightbarbutton').addEventListener('click', toggleRightBar);
