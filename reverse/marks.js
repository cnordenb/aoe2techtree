const NEXT_STEP = new Map([[undefined, markRequired], ['required', markExcluded], ['excluded', removeExcluded]]);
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
    marks.set(item, 'required');
    [...ascendantsOf(item, parents)].filter(isExcluded).forEach((ascendant) => removeExcluded(ascendant, parents));
}

function markExcluded(item, parents) {
    withDescendants(item, parents).forEach((each) => marks.set(each, 'excluded'));
}

function removeExcluded(item, parents) {
    withDescendants(item, parents).filter(isExcluded).forEach((each) => marks.delete(each));
}

function moveToNextMark(item, parents) {
    NEXT_STEP.get(marks.get(item))(item, parents);
}

function civHasItem(civLists, item) {
    const [kind, id] = item.split('_');
    return civLists[kind].includes(Number(id));
}

function fitsEveryMark(civLists) {
    return [...marks].every(([item, mark]) => civHasItem(civLists, item) === (mark === 'required'));
}
