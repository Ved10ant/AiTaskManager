import mongoose from 'mongoose';
import bcrypt from 'bcrypt';


const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    role: {
      type: String,
      enum: ['admin', 'employee'],
      default: 'employee',
    },
    skills: {
      type: [String],
      default: [],
    },
    experienceYears: {
      type: Number,
      default: 0,
    },
    currentWorkload: {
      type: Number,
      default: 0,
    },
    availabilityStatus: {
      type: String,
      enum: ['available', 'busy'],
      default: 'available',
    },
    performanceScore: {
      type: Number,
      default: 50,
      min: 0,
      max: 100,
    },
    bio: {
      type: String,
      max: 180,
      min: 0,
      default: '',
    },
    avatar: {
      type: String,
      default: '',
    },
    googleId: {
      type: String
    },
    password: {
      type: String,
      required: function () {
        return !this.googleId;
      }
    },
  },
  {
    timestamps: true,
  }
);

// Match user entered password to hashed password in database
userSchema.methods.matchPassword = async function (enteredPassword) {
  if (!this.password || typeof enteredPassword !== 'string' || !enteredPassword) {
    return false;
  }
  return await bcrypt.compare(enteredPassword, this.password);
};

// Encrypt password using bcrypt
userSchema.pre('save', async function () {
  if (!this.isModified('password') || !this.password) {
    return;
  }

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

const User = mongoose.model('User', userSchema);

export default User;
