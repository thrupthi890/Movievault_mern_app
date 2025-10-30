import User from '../models/userModel.js';
import generateToken from '../utils/generateToken.js';

// Register a new user
export const registerUser = async (req, res) => {
  const { name, email, password } = req.body;
  try {
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const user = await User.create({ name, email, password });
    if (user) {
      return res.status(201).json({
        message: 'User registered successfully',
        _id: user._id,
        name: user.name,
        email: user.email,
        token: generateToken(user._id),
      });
    } else {
      return res.status(400).json({ message: 'Invalid user data' });
    }
  } catch (err) {
    return res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Login user
export const authUser = async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    if (user && await user.matchPassword(password)) {
      // Generate token if password matches
      const token = generateToken(user._id);
      return res.json({
        success: true,
        message: 'Login successful',
        _id: user._id,
        name: user.name,
        email: user.email,
        token,  // Ensure token is returned here
        favorites: user.favorites,
      });
    } else {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }
  } catch (err) {
    console.error("Error in authUser:", err); // Log the error for debugging
    return res.status(500).json({ success: false, message: 'Login failed', error: err.message });
  }
};

// Get user profile
export const getUserProfile = async (req, res) => {
  const user = await User.findById(req.user._id);
  if (user) {
    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      favorites: user.favorites,
    });
  } else {
    res.status(404).json({ message: 'User not found' });
  }
};

// Add to favorites
export const addToFavorites = async (req, res) => {
  const { tmdbId, title, posterPath, overview } = req.body;

  const user = await User.findById(req.user._id);
  const alreadyExists = user.favorites.find((movie) => movie.tmdbId === tmdbId);
  if (alreadyExists) {
    return res.status(400).json({ message: 'Movie already in favorites' });
  }

  user.favorites.push({ tmdbId, title, posterPath, overview });
  await user.save();

  res.json({ message: 'Movie added to favorites' });
};

// Remove from favorites
export const removeFromFavorites = async (req, res) => {
  const { tmdbId } = req.params;

  const user = await User.findById(req.user._id);
  user.favorites = user.favorites.filter(
    (movie) => movie.tmdbId !== parseInt(tmdbId)
  );
  await user.save();

  res.json({ message: 'Movie removed from favorites' });
};

// Get all favorites
export const getFavorites = async (req, res) => {
  const user = await User.findById(req.user._id);
  res.json(user.favorites);
};
