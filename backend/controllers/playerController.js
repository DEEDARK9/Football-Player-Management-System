const Player = require('../models/Player');
const cloudinary = require('../config/cloudinary');
const fs = require('fs');

// @desc    Create a new player (save from API or manually)
// @route   POST /api/players
const createPlayer = async (req, res) => {
    try {
        const { playerId, playerName, age, nationality, team, position, image, notes, rating, favorite } = req.body;

        if (!playerId || !playerName) {
            return res.status(400).json({ message: 'Player ID and name are required' });
        }

        // check if this user already saved this player
        const existingPlayer = await Player.findOne({ playerId, createdBy: req.user._id });
        if (existingPlayer) {
            return res.status(400).json({ message: 'You already saved this player' });
        }

        let imageUrl = image || '';

        // if a file was uploaded via multer, upload it to cloudinary
        if (req.file) {
            const result = await cloudinary.uploader.upload(req.file.path, {
                folder: 'football-players',
            });
            imageUrl = result.secure_url;

            // delete the temp file from uploads folder
            fs.unlinkSync(req.file.path);
        }

        const player = await Player.create({
            playerId,
            playerName,
            age,
            nationality,
            team,
            position,
            image: imageUrl,
            notes: notes || '',
            rating: rating || 5,
            favorite: favorite || false,
            createdBy: req.user._id,
        });

        res.status(201).json(player);
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Get all saved players for the logged in user
// @route   GET /api/players
const getPlayers = async (req, res) => {
    try {
        // only get players that belong to the logged in user
        const players = await Player.find({ createdBy: req.user._id }).sort({ createdAt: -1 });
        res.json(players);
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Get a single player by id
// @route   GET /api/players/:id
const getPlayerById = async (req, res) => {
    try {
        const player = await Player.findById(req.params.id);

        if (!player) {
            return res.status(404).json({ message: 'Player not found' });
        }

        // make sure the player belongs to the logged in user
        if (player.createdBy.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        res.json(player);
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Update a player (notes, rating, favorite, image)
// @route   PUT /api/players/:id
const updatePlayer = async (req, res) => {
    try {
        let player = await Player.findById(req.params.id);

        if (!player) {
            return res.status(404).json({ message: 'Player not found' });
        }

        // check ownership
        if (player.createdBy.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        // if a new image was uploaded, upload to cloudinary and replace
        if (req.file) {
            // delete old image from cloudinary if it exists
            if (player.image && player.image.includes('cloudinary')) {
                // extract public_id from the url
                const parts = player.image.split('/');
                const filename = parts[parts.length - 1];
                const publicId = 'football-players/' + filename.split('.')[0];
                await cloudinary.uploader.destroy(publicId);
            }

            // upload new image
            const result = await cloudinary.uploader.upload(req.file.path, {
                folder: 'football-players',
            });
            req.body.image = result.secure_url;

            // delete temp file
            fs.unlinkSync(req.file.path);
        }

        // update the player with whatever fields were sent
        player = await Player.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json(player);
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Delete a player
// @route   DELETE /api/players/:id
const deletePlayer = async (req, res) => {
    try {
        const player = await Player.findById(req.params.id);

        if (!player) {
            return res.status(404).json({ message: 'Player not found' });
        }

        // check ownership
        if (player.createdBy.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        // delete image from cloudinary if it exists
        if (player.image && player.image.includes('cloudinary')) {
            const parts = player.image.split('/');
            const filename = parts[parts.length - 1];
            const publicId = 'football-players/' + filename.split('.')[0];
            await cloudinary.uploader.destroy(publicId);
        }

        await Player.findByIdAndDelete(req.params.id);
        res.json({ message: 'Player removed' });
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Upload/replace player image
// @route   PUT /api/players/:id/image
const uploadImage = async (req, res) => {
    try {
        let player = await Player.findById(req.params.id);

        if (!player) {
            return res.status(404).json({ message: 'Player not found' });
        }

        if (player.createdBy.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        if (!req.file) {
            return res.status(400).json({ message: 'Please upload an image' });
        }

        // delete old cloudinary image if exists
        if (player.image && player.image.includes('cloudinary')) {
            const parts = player.image.split('/');
            const filename = parts[parts.length - 1];
            const publicId = 'football-players/' + filename.split('.')[0];
            await cloudinary.uploader.destroy(publicId);
        }

        // upload new image to cloudinary
        const result = await cloudinary.uploader.upload(req.file.path, {
            folder: 'football-players',
        });

        // update player with new image url
        player = await Player.findByIdAndUpdate(
            req.params.id,
            { image: result.secure_url },
            { new: true }
        );

        // cleanup temp file
        fs.unlinkSync(req.file.path);

        res.json(player);
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Delete player image
// @route   DELETE /api/players/:id/image
const deleteImage = async (req, res) => {
    try {
        let player = await Player.findById(req.params.id);

        if (!player) {
            return res.status(404).json({ message: 'Player not found' });
        }

        if (player.createdBy.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        // delete from cloudinary
        if (player.image && player.image.includes('cloudinary')) {
            const parts = player.image.split('/');
            const filename = parts[parts.length - 1];
            const publicId = 'football-players/' + filename.split('.')[0];
            await cloudinary.uploader.destroy(publicId);
        }

        // set image to empty string
        player = await Player.findByIdAndUpdate(
            req.params.id,
            { image: '' },
            { new: true }
        );

        res.json({ message: 'Image deleted', player });
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = { createPlayer, getPlayers, getPlayerById, updatePlayer, deletePlayer, uploadImage, deleteImage };
