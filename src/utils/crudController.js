const { getById, nextId, parseId, removeById } = require("./crud");

function createCrudController(collection, resourceName, requiredFields = []) {
    const resourceNameCapitalized = resourceName.charAt(0).toUpperCase() + resourceName.slice(1);

    function formatFieldsMessage(fields) {
        if (fields.length === 1) return `${fields[0]} is required`;
        if (fields.length === 2) return `${fields[0]} and ${fields[1]} are required`;
        return `${fields.slice(0, -1).join(", ")}, and ${fields[fields.length - 1]} are required`;
    }

    function getAll(req, res) {
        if (!collection.length) {
            return res.status(404).json({ message: `No ${resourceName} data available` });
        }
        res.json(collection);
    }

    function getByIdHandler(req, res) {
        const item = getById(collection, req.params.id);
        if (!item) {
            return res.status(404).json({ 
                error: `${resourceNameCapitalized} ID not found`, 
                message: `No ${resourceName} data found for ID: ${parseId(req.params.id)}` 
            });
        }
        res.json(item);
    }

    function create(req, res) {
        if (requiredFields.length > 0) {
            for (const field of requiredFields) {
                // If it's strictly undefined or empty string, we reject.
                // We don't reject 0 or false, which are valid numbers/booleans.
                if (req.body[field] === undefined || req.body[field] === "") {
                    return res.status(400).json({ 
                        error: "Bad Request", 
                        message: formatFieldsMessage(requiredFields) 
                    });
                }
            }
        }

        const newRecord = { id: nextId(collection) };
        if (requiredFields.length > 0) {
            requiredFields.forEach(field => {
                newRecord[field] = req.body[field];
            });
        } else {
            Object.assign(newRecord, req.body);
        }

        collection.push(newRecord);
        res.status(201).json({ 
            message: `${resourceNameCapitalized} record created successfully`, 
            data: newRecord 
        });
    }

    function update(req, res) {
        const item = getById(collection, req.params.id);
        if (!item) {
            // Keep the "Not Found" error consistent with original controllers
            return res.status(404).json({ 
                error: "Not Found", 
                message: `${resourceNameCapitalized} record with ID ${parseId(req.params.id)} not found` 
            });
        }

        Object.assign(item, req.body);
        res.json({ 
            message: `${resourceNameCapitalized} record updated successfully`, 
            data: item 
        });
    }

    function deleteHandler(req, res) {
        const item = removeById(collection, req.params.id);
        if (!item) {
            return res.status(404).json({ 
                error: "Not Found", 
                message: `${resourceNameCapitalized} record with ID ${parseId(req.params.id)} not found` 
            });
        }
        res.json({ 
            message: `${resourceNameCapitalized} record deleted successfully`, 
            data: item 
        });
    }

    return { 
        getAll, 
        getById: getByIdHandler, 
        create, 
        update, 
        delete: deleteHandler 
    };
}

module.exports = { createCrudController };
