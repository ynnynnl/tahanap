import express from 'express';
import User from '../models/User.js'; // Assuming User model is defined
import Property from '../models/Property.js'; // Assuming Property model is defined

const router = express.Router();

// Route to fetch total users
router.get('/total-users', async (req, res) => {
    try {
        const userCount = await User.countDocuments(); // Counts all users
        res.json({ totalUsers: userCount });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching total users', error });
    }
});

// Route to fetch total properties listed
router.get('/total-properties', async (req, res) => {
    try {
        const propertyCount = await Property.countDocuments(); // Counts all properties
        res.json({ totalProperties: propertyCount });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching total properties', error });
    }
});

export default router;
