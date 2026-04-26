function parseId(value) {
    return Number.parseInt(value, 10);
}

function getById(list, id) {
    return list.find((item) => item.id === parseId(id));
}

function removeById(list, id) {
    const index = list.findIndex((item) => item.id === parseId(id));
    if (index === -1) {
        return null;
    }
    return list.splice(index, 1)[0];
}

function nextId(list) {
    return list.length ? Math.max(...list.map((item) => item.id)) + 1 : 1;
}

module.exports = { getById, nextId, parseId, removeById };
