const Profile = require('../models/profileModel')
const mongoose = require('mongoose')
const User = require('../models/userModel')
const Qna = require('../models/qnaModel')
const cloudinary = require('../middleware/cloudinaryConfig');



const getProfile = async (req, res) => {
    const userid = req.user._id;
    const profile = await Profile.findOne({ user_id: userid }).sort({ createdAt: -1 })

    const user = await User.findById(userid)
    const username = user.username
    const qna = await Qna.find({ username, ispublic: true }).sort({ createdAt: -1 })
    if (!profile) {
        return res.status(404).json({ error: 'Profile not found' });
    }
    res.status(200).json({ profileData: profile, qnas: qna })
}

const getOtherProfile = async (req, res) => {
    try {
        const { usenam } = req.params; 
        if (!usenam) {
            return res.status(400).json({ error: 'Username is required' });
        }

        const profile = await Profile.findOne({ username: usenam });
        const qna = await Qna.find({ username: usenam, ispublic: true }).sort({ createdAt: -1 })
        res.status(200).json({ profileData: profile, qnas: qna, userName: usenam });
    } catch (error) {
        console.error("Error fetching profile:", error);
        res.status(500).json({ error: 'An error occurred while fetching the profile' });
    }
};



const createProfile = async (req, res) => {
    if (!req.user) {
        return res.status(401).json({ error: 'Authentication required' });
    }

    const { name, age, bio } = req.body;
    const profileImage = req.file;

    let emptyFields = [];
    if (!name) emptyFields.push('name');
    if (!age) emptyFields.push('age');
    if (!bio) emptyFields.push('bio');

    if (emptyFields.length > 0) {
        return res.status(400).json({ error: 'Please provide all required fields', emptyFields });
    }

    try {
        const user_id = req.user._id;
        const user = await User.findById(user_id);

        // Image URL from Cloudinary upload
        let imageUrl = '';
        if (profileImage) {
            imageUrl = profileImage.path; // The Cloudinary URL is stored in the path property
        }

        // Create profile in MongoDB with Cloudinary URL
        const profile = await Profile.create({
            name,
            age,
            bio,
            user_id,
            username: user.username,
            email: user.email,
            profileImage: imageUrl // Store the Cloudinary URL
        });

        res.status(200).json(profile);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

const updateProfile = async (req, res) => {
    if (!req.user) {
        return res.status(401).json({ error: 'Authentication required' });
    }

    const { name, age, bio } = req.body;
    const profileImageFile = req.file;
    const profileImageURL = req.body.profileImageURL;

    let emptyFields = [];
    if (!name) emptyFields.push('name');
    if (!age) emptyFields.push('age');
    if (!bio) emptyFields.push('bio');

    if (emptyFields.length > 0) {
        return res.status(400).json({ error: 'Please provide all required fields', emptyFields });
    }

    try {
        const user_id = req.user._id;
        const user = await User.findById(user_id);

        let imageUrl = '';

        if (profileImageFile) {
            imageUrl = profileImageFile.path; // The Cloudinary URL is stored in the path property
        } else if (profileImageURL) {
            imageUrl = profileImageURL;
        }

        const profile = await Profile.findOneAndUpdate(
            { user_id },
            {
                name,
                age,
                bio,
                profileImage: imageUrl,
                username: user.username,
                email: user.email
            },
            { new: true, upsert: true } // 'new' returns the updated document, 'upsert' creates if it doesn't exist
        );

        res.status(200).json(profile);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};





module.exports = {
    updateProfile,
    getProfile,
    createProfile,
    getOtherProfile
}