const marks = new Map();

function ascendantsOf(item, parents, found = new Set()) {
    for (const parent of parents.get(item) ?? []) {
        if (!found.has(parent)) {
            ascendantsOf(parent, parents, found.add(parent));
        }
    }
    return found;
}

function withDescendants(item, parents) {
    return [item, ...[...parents.keys()].filter((lower) => ascendantsOf(lower, parents).has(item))];
}

const isExcluded = (item) => marks.get(item) === 'excluded';

function markRequired(item, parents) {
    [...ascendantsOf(item, parents)].filter(isExcluded).forEach((each) => marks.delete(each));
    marks.set(item, 'required');
}

function markExcluded(item, parents) {
    withDescendants(item, parents).forEach((each) => marks.delete(each));
    marks.set(item, 'excluded');
}

function toggleRequired(item, parents) {
    marks.get(item) === 'required' ? marks.delete(item) : markRequired(item, parents);
}

function toggleExcluded(item, parents) {
    isExcluded(item) ? marks.delete(item) : markExcluded(item, parents);
}

function civHasItem(civLists, item) {
    const [kind, id] = item.split('_');
    return civLists[kind].includes(Number(id));
}

function fitsEveryMark(civLists) {
    return [...marks].every(([item, mark]) => civHasItem(civLists, item) === (mark === 'required'));
}
