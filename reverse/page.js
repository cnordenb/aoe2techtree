const loadOriginalFile = loadJson;
const drawOriginalItem = drawItem;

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
    const mark = marks.get(itemOf(node.id));
    node.classList.toggle('is-required', mark === 'required');
    node.classList.toggle('is-excluded', mark === 'excluded');
}

function drawMarkableItem(node, elementHeight, treeHeight, draw) {
    drawOriginalItem(node, elementHeight, treeHeight, draw);
    SVG(`#${node.id}_overlay`)
        .off('click')
        .click(() => {
            moveToNextMark(itemOf(node.id), parentsByItem());
            document.querySelectorAll('#root .node').forEach(showMark);
            listCivs();
        });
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
