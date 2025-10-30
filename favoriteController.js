import User from '../models/userModel.js'

// add favorite 
export const addFavorite = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const { tmdbId, title, posterPath, overview } = req.body;

    const alreadyExists = user.favorites.find(fav => fav.tmdbId === tmdbId);
    if (alreadyExists) {
      return res.status(400).json({ message: 'Movie already added to favorites' });
    }

    user.favorites.push({ tmdbId, title, posterPath, overview });
    await user.save();

    res.status(201).json({ message: 'Movie added to favorites' });
  } catch (error) {
    res.status(500).json({ message: 'Server error while adding favorite' });
  }
};

// get favorites 
export const getFavorites = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    res.json(user.favorites);
  } catch (error) {
    res.status(500).json({ message: 'Server error while fetching favorites' });
  }
};

// remove favorites 
export const removeFavorite = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const movieId = req.params.id;

    user.favorites = user.favorites.filter(fav => fav.tmdbId !== parseInt(movieId));
    await user.save();

    res.json({ message: 'Movie removed from favorites' });
  } catch (error) {
    res.status(500).json({ message: 'Server error while removing favorite' });
  }
};
