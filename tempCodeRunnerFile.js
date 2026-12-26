use("auralis");

db.users.find(
  {},
  {
    _id: 1,
    email: 1,
    username: 1,
    displayName: 1,
    bio: 1,
    profilePhoto: 1,
    privacy: 1,
    createdAt: 1,
    updatedAt: 1,
  },
).sort({ updatedAt: -1 });
