-- This is a MongoDB setup script (conceptual - MongoDB doesn't use SQL)
-- In MongoDB, collections are created automatically when you insert documents

-- Collections that will be created:
-- 1. lists - stores board lists/columns
-- 2. cards - stores individual cards

-- Sample data structure for lists:
-- {
--   _id: ObjectId,
--   title: String,
--   createdAt: Date,
--   updatedAt: Date
-- }

-- Sample data structure for cards:
-- {
--   _id: ObjectId,
--   title: String,
--   description: String (optional),
--   listId: String (reference to list),
--   position: Number,
--   createdAt: Date,
--   updatedAt: Date
-- }

-- To set up your MongoDB database:
-- 1. Create a MongoDB Atlas account or set up local MongoDB
-- 2. Create a database named 'taskio'
-- 3. Set the MONGODB_URI environment variable
-- 4. The collections will be created automatically when you add your first list/card
