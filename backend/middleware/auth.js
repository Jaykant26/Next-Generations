function requireAuth(req, res, next) {
    if (!req.session.userId) {
        return res.status(401).json({
            message: "Please log in first."
        });
    }

    next();
}

function requireAdmin(req, res, next) {
    if (!req.session.userId || req.session.role !== "admin") {
        return res.status(403).json({
            message: "Admin access required."
        });
    }

    next();
}

module.exports = { requireAuth, requireAdmin };