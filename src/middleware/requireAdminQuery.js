const requireAdminQuery = (req, res, next) => {
    if (req.query.admin !== 'true') {
        return res.status(403).json({
            error: 'Forbidden',
            message: 'Access denied. Use ?admin=true to access this resource.'
        });
    }

    next();
};

module.exports = requireAdminQuery;
