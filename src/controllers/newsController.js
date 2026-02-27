import { Article } from "../models/Article.js";

export const getArticles = async (req, res) => {
    try {
        const { after, before, page = 1, limit = 10 } = req.query;
        let query = {};
        
        if (after || before) {
            query.publicationDate = {};
            if (after) query.publicationDate.$gte = new Date(after);
            if (before) query.publicationDate.$lte = new Date(before);
        }

        const skip = (parseInt(page) - 1) * parseInt(limit);
        
        const articles = await Article.find(query)
            .sort({ publicationDate: -1 })
            .skip(skip)
            .limit(parseInt(limit));
            
        const total = await Article.countDocuments(query);
        
        res.json({
            data: articles,
            meta: {
                total,
                page: parseInt(page),
                limit: parseInt(limit),
                totalPages: Math.ceil(total / parseInt(limit))
            }
        });
    } catch (error) {
        res.status(500).json({ error: "Internal server error" });
    }
};
