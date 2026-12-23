const KINDS = {building: 'buildings', unit: 'units', tech: 'techs'};
const displayOriginalTree = displayData;
const getOriginalTree = getDefaultTree;
const getOriginalConnections = getConnections;

function listsOf(techtree) {
    return Object.fromEntries(Object.entries(KINDS).map(([kind, list]) => [kind, techtree[list].map(({id}) => id)]));
}

function readCivilizations() {
    return Object.entries(data.techtrees).map(([name, techtree]) => ({
        name,
        nameId: data.civ_names[name],
        emblem: `img/Civs/${name.toLowerCase()}.png`,
        lists: listsOf(techtree),
    }));
}

const isOwned = (item) => civilizations.some(({lists}) => civHasItem(lists, item));

function getOwnedTree() {
    const ownedTree = getOriginalTree();
    for (const {rows} of ownedTree.lanes) {
        Object.keys(rows).forEach((row) => rows[row] = rows[row].filter(({id}) => isOwned(id)));
    }
    ownedTree.updatePositions();
    return ownedTree;
}

function getOwnedConnections() {
    return getOriginalConnections().filter((line) => line.every(isOwned));
}

function makeCaretMarkable({id, x, y, width}) {
    const [kind, number] = id.split('_');
    itemNameIds.set(id, data.data[KINDS[kind]][number].LanguageNameId);
    makeMarkable(id, x, y, width);
}

function showReversedTree() {
    civilizations = readCivilizations();
    displayOriginalTree();
    SVG.find('.cross, .earlier-age, [id$="_disabled_gray"]').forEach((picture) => picture.remove());
    tree.lanes.flatMap(({rows}) => Object.values(rows).flat()).forEach(makeCaretMarkable);
    rememberLines();
    fillBars();
}

getDefaultTree = getOwnedTree;
getConnections = getOwnedConnections;
loadCiv = () => {};
displayData = showReversedTree;
