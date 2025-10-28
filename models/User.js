const mongoose = require('mongoose');
const validator = require('validator');

const UserSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      validate: {
        validator: validator.isEmail,
        message: 'Invalid email address',
      },
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters long'],
      validate: {
        validator: (value) => {
          return validator.isStrongPassword(value);
        },
        message:
          'Password must contain at least one uppercase letter, one lowercase letter, and one number.',
      },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', UserSchema);
