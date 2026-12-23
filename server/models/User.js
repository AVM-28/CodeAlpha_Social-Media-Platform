const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    handle: { type: String, required: true, unique: true, lowercase: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    avatar: { type: String, default: '../assets/images/avatar-clara.jpg' },
    cover: { type: String, default: '../assets/images/cover-plaster.svg' },
    bio: { type: String, default: '' },
    location: { type: String, default: 'Portland, OR' },
    joined: { type: String, default: 'Joined December 2026' },
    followersCount: { type: Number, default: 0 },
    followingCount: { type: Number, default: 0 },
    following: { type: [String], default: [] }
  },
  { timestamps: true }
);

userSchema.methods.toPublicJSON = function () {
  return {
    id: this._id,
    name: this.name,
    handle: this.handle,
    email: this.email,
    avatar: this.avatar,
    cover: this.cover,
    bio: this.bio,
    location: this.location,
    joined: this.joined,
    followers: this.followersCount,
    followingCount: this.followingCount,
    following: this.following
  };
};

module.exports = mongoose.model('User', userSchema);
