let count = 1;
function createTree(arr, parentId = "") {
    const tree = [];
    arr.forEach(category => {
        if ((category.parentId) == (parentId)) {
            const index = count++;
            category.index = index;
            const children = createTree(arr, category.id);
            if (children.length > 0) {
                category.children = children;
            }
            tree.push(category);
        }
    });

    return tree;    
}


module.exports.tree = (arr) => {
    const treeArray = createTree(arr);
    count = 1;
    return treeArray;
}