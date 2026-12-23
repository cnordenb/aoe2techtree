const loadOriginalFile = loadJson;
const drawOriginalItem = drawItem;
let civTrees = null;

function loadCivTree(civName) {
    return new Promise((resolve) => loadOriginalFile(`data/trees/${civName.toUpperCase()}.json`, resolve));
}

function loadFileOrMergedTree(file, callback) {
    if (file.startsWith('data/trees/')) {
        civTrees ??= Promise.all(Object.keys(data.civs).map(loadCivTree));
        civTrees.then((trees) => drawShownPart(trees, callback));
    } else {
        loadOriginalFile(file, callback);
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

function drawMarkableItem(node, elementHeight, treeHeight, draw) {
    drawOriginalItem(node, elementHeight, treeHeight, draw);
    itemNameIds.set(itemOf(node.id), node.name_string_id);
    makeMarkable(node.id, node.x, node.y, elementHeight);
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

function readCivilizations() {
    return Object.entries(data.civs).map(([name, civ]) => ({
        name,
        nameId: civ.name_string_id,
        emblem: `${IMG_FOLDER}Civs/${name.toLowerCase()}.png`,
        lists: civ,
    }));
}

function showReversedTree() {
    civilizations = readCivilizations();
    drawTree();
    fillColourKey();
    fillBars();
}

loadJson = loadFileOrMergedTree;
drawItem = drawMarkableItem;
displayData = showReversedTree;
