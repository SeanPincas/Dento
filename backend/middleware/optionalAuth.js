import jwt from "jsonwebtoken"

// The assistant answers guests too: a token is read when present, and its
// absence is not an error.
const optionalAuth = (req, _res, next) => {
    if (!req.body) req.body = {}
    // Only a verified token may say who this is: never trust a userId sent in
    // the body, or anyone could change another account's slip.
    delete req.body.userId
    const { token } = req.headers
    if (token) {
        try {
            req.body.userId = jwt.verify(token, process.env.JWT_SECRET).id
        } catch {
            // an expired token just means "guest"
        }
    }
    next()
}

export default optionalAuth
