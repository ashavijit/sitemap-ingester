import mongoose from "mongoose";


const articleSchema = new mongoose.Schema({
    url : {
        type : String,
        required : true,
        unique : true
    },
    title : {
        type : String,
        required : true,
        default : null
    },
    publicationDate : {
        type : Date,
        required : true,
        index : true
    },
    keywords : {
        type : [String],
        default : []
    },
    ingestedAt : {
        type : Date,
        default : Date.now
    }
} , {
    timestamps : true,
    versionKey : false,
}
);

articleSchema.index({ publicationDate : -1 });

export const Article = mongoose.model("Article", articleSchema);