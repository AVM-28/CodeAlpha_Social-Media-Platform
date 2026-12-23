const mongoose = require('mongoose');

const commentSchema = new mongoose.Schema(
  {
    authorHandle: { type: String, required: true },
    authorName: { type: String, required: true },
    authorAvatar: { type: String, default: '../assets/images/avatar-clara.jpg' },
    text: { type: String, required: true, trim: true },
    timeLabel: { type: String, default: 'Just now' }
  },
  { timestamps: true }
);

const postSchema = new mongoose.Schema(
  {
    authorHandle: { type: String, required: true, index: true },
    authorName: { type: String, required: true },
    authorAvatar: { type: String, default: '../assets/images/avatar-clara.jpg' },
    body: { type: String, default: '', trim: true },
    image: { type: String, default: '' },
    imageAlt: { type: String, default: '' },
    imageClass: { type: String, default: 'h-64' },
    timeLabel: { type: String, default: 'Just now' },
    likesCount: { type: Number, default: 0 },
    likedBy: { type: [String], default: [] },
    repostsCount: { type: Number, default: 0 },
    repostedBy: { type: [String], default: [] },
    bookmarkedBy: { type: [String], default: [] },
    comments: { type: [commentSchema], default: [] },
    searchOnly: { type: Boolean, default: false },
    profileSeed: { type: Boolean, default: false }
  },
  { timestamps: true }
);

postSchema.methods.toClientJSON = function (viewerHandle) {
  return {
    id: String(this._id),
    authorHandle: this.authorHandle,
    authorName: this.authorName,
    authorAvatar: this.authorAvatar,
    body: this.body,
    image: this.image,
    imageAlt: this.imageAlt,
    imageClass: this.imageClass,
    timeLabel: this.timeLabel,
    likes: this.likesCount,
    liked: viewerHandle ? this.likedBy.includes(viewerHandle) : false,
    reposts: this.repostsCount,
    reposted: viewerHandle ? this.repostedBy.includes(viewerHandle) : false,
    bookmarked: viewerHandle ? this.bookmarkedBy.includes(viewerHandle) : false,
    comments: this.comments.map((c) => ({
      id: String(c._id),
      authorHandle: c.authorHandle,
      authorName: c.authorName,
      authorAvatar: c.authorAvatar,
      text: c.text,
      timeLabel: c.timeLabel
    })),
    searchOnly: this.searchOnly,
    profileSeed: this.profileSeed
  };
};

module.exports = mongoose.model('Post', postSchema);
