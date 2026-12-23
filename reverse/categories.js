const CATEGORIES = ['common', 'regional', 'unique'];
const hiddenCategories = new Set(['unique']);

function categoryOf(node) {
    return CATEGORIES.find((category) => node.node_type?.toLowerCase().startsWith(category)) ?? 'common';
}

const isShown = (node) => !hiddenCategories.has(categoryOf(node));

function shownPartOf(tree) {
    return {buildings: tree.buildings.filter(isShown), units_techs: tree.units_techs.filter(isShown)};
}

function switchCategory(category) {
    hiddenCategories.delete(category) || hiddenCategories.add(category);
}
