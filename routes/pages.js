const express = require('express');
const router = express.Router();

// Imports
const User = require('../models/User');
const upload = require('../middleware/uploadMiddleware');

// FIX YAHAN HAI: Naye models ko import karo
const AchievementPost = require('../models/AchievementPost');
const MarketplaceItem = require('../models/MarketplaceItem');


// GET Route: Homepage
router.get('/', (req, res) => {
    res.render('index', { currentPath: req.path });
});

// GET Route: About page
router.get('/about', (req, res) => {
    res.render('about', { currentPath: req.path });
});

// GET Route: Marketplace Page
router.get('/marketplace', (req, res) => {
  res.render('marketplace', { user: req.user, currentPath: req.path });
});

// GET Route: Achievements Page
router.get('/achievements', (req, res) => {
  res.render('achievements', { user: req.user, currentPath: req.path });
});

// GET Route: Post Achievement Form Page
router.get('/postform', (req, res) => {
    res.render('postform', { user: req.user, currentPath: req.path });
});

// GET Route: Community Page
router.get('/community', (req, res) => {
  res.render('community', { user: req.user, currentPath: req.path });
});

// GET Route: Post Waste Page
router.get('/post', (req, res) => {
    res.render('post', { user: req.user, currentPath: req.path });
});

// GET Route: User's own profile page
router.get('/myprofile', async (req, res) => {
    try {
        const userId = req.user.id;

        const [user, achievements, items] = await Promise.all([
            User.findById(userId).select('-password'),
            AchievementPost.find({ author: userId }).sort({ createdAt: -1 }),
            MarketplaceItem.find({ seller: userId }).sort({ createdAt: -1 })
        ]);

        if (!user) {
            return res.redirect('/login');
        }

        res.render('myprofile', {
            user,
            achievements,
            items,
            currentPath: req.path
        });

    } catch (error) {
        console.error("Profile page error:", error);
        res.redirect('/');
    }
});

// GET Route: Edit profile form
router.get('/profile/edit', async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        res.render('edit-profile', {
            user,
            currentPath: req.path
        });
    } catch (error) {
        console.error(error);
        res.redirect('/myprofile');
    }
});

// POST Route: Profile update
router.post('/profile/edit', upload.single('avatar'), async (req, res) => {
    try {
        const { name, about } = req.body;
        const user = await User.findById(req.user.id);

        if (!user) {
            return res.redirect('/login');
        }

        user.name = name;
        user.about = about;

        if (req.file) {
            user.avatar = '/uploads/avatars/' + req.file.filename;
        }

        await user.save();
        res.redirect('/myprofile');

    } catch (error) {
        console.error("Profile update error:", error);
        res.redirect('/profile/edit');
    }
});


module.exports = router;