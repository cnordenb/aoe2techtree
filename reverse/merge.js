const AGE_ROWS = 8;

function mostCounted(counts) {
    return [...counts].reduce((best, entry) => entry[1] > best[1] ? entry : best)[0];
}

function mergeNodes(trees, list) {
    const versionsOfNode = new Map();
    for (const node of trees.flatMap((tree) => tree[list])) {
        if (node.node_status !== 'NotAvailable') {
            const version = JSON.stringify({...node, node_status: 'ResearchedCompleted', grid: null});
            const counts = versionsOfNode.get(node.id) ?? new Map();
            versionsOfNode.set(node.id, counts.set(version, (counts.get(version) ?? 0) + 1));
        }
    }
    return new Map([...versionsOfNode].map(([id, counts]) => [id, JSON.parse(mostCounted(counts))]));
}

function placeBefore(merged, entry, laterEntries, isSame) {
    const followers = laterEntries.map((later) => merged.findIndex((known) => isSame(known, later)));
    merged.splice(followers.find((index) => index >= 0) ?? merged.length, 0, entry);
}

function mergeOrder(orders) {
    const merged = [];
    for (const order of orders) {
        order.forEach((id, position) => {
            if (!merged.includes(id)) {
                placeBefore(merged, id, order.slice(position + 1), (known, later) => known === later);
            }
        });
    }
    return merged;
}

function columnsOf(grid, items) {
    return grid[0].map((_, column) => grid.map((row) => row[column]).filter((id) => items.has(id)));
}

const sharesItem = (column, ids) => ids.some((id) => column.includes(id));

function placeColumn(merged, ids, laterColumns, items) {
    let target = merged.find((column) => sharesItem(column, ids));
    if (!target) {
        target = Array(AGE_ROWS).fill(null);
        placeBefore(merged, target, laterColumns, sharesItem);
    }
    const crowdedOut = [];
    for (const id of ids.filter((id) => !merged.some((column) => column.includes(id)))) {
        const {row} = items.get(id);
        if (target[row] === null) {
            target[row] = id;
        } else {
            crowdedOut.push(id);
        }
    }
    if (crowdedOut.length > 0) {
        placeColumn(merged, crowdedOut, laterColumns, items);
    }
}

function mergeColumns(grids, items) {
    const merged = [];
    for (const grid of grids) {
        const columns = columnsOf(grid, items).filter((ids) => ids.length > 0);
        columns.forEach((ids, position) => placeColumn(merged, ids, columns.slice(position + 1), items));
    }
    return merged.length > 0 ? merged : [Array(AGE_ROWS).fill(null)];
}

function mergeGrids(grids, items) {
    const columns = mergeColumns(grids, items);
    return Array.from({length: AGE_ROWS}, (_, row) => columns.map((column) => column[row]));
}

function mergeTrees(trees) {
    const buildings = mergeNodes(trees, 'buildings');
    const items = mergeNodes(trees, 'units_techs');
    const gridsOf = (id) => trees.flatMap((tree) => tree.buildings.filter((building) => building.id === id))
        .map((building) => building.grid);
    return {
        buildings: mergeOrder(trees.map((tree) => tree.buildings.map((building) => building.id)))
            .filter((id) => buildings.has(id))
            .map((id) => ({...buildings.get(id), grid: mergeGrids(gridsOf(id), items)})),
        units_techs: [...items.values()],
    };
}
