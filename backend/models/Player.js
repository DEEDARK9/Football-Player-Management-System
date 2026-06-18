const mongoose = require('mongoose');

const playerSchema = new mongoose.Schema({
    playerId: {
        type: Number,
        required: true,
    },
    playerName: {
        type: String,
        required: [true, 'Player name is required'],
    },
    age: {
        type: Number,
    },
    nationality: {
        type: String,
    },
    team: {
        type: String,
    },
    position: {
        type: String,
    },
    image: {
        type: String, // cloudinary URL or API photo URL
        default: '',
    },
    notes: {
        type: String,
        default: '',
    },
    rating: {
        type: Number,
        min: 1,
        max: 10,
        default: 5,
    },
    favorite: {
        type: Boolean,
        default: false,
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

module.exports = mongoose.model('Player', playerSchema);
