const mongoose = require("mongoose");
const validate = require("validator");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema(
  {
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    email: {
      type: String,
      required: [true, "Enter an Email"],
      validate: [validate.isEmail, "Enter a valid email"],
      unique: true,
      lowercase: true,
    },
    password: {
      type: String,
      required: [true, "Enter a password"],
      minlength: [6, "Minimum password length is 6 character"],
    },
  },
  { timestamps: true },
);

userSchema.pre("save", async function () {
  const salt = await bcrypt.genSalt();
  this.password = await bcrypt.hash(this.password, salt);
});

userSchema.statics.login =  async function (email, password) {
  const user = await this.findOne({ email });
  if (!user) {
    const error = new Error("Incorrect email");
    error.field = "email";
    throw error;
  }

  const auth = await bcrypt.compare(password, user.password)
  if (!auth) {
    const error = new Error("Incorrect email");
    error.field = "password";
    throw error;
  }

  return user
};

module.exports = mongoose.model("User", userSchema);
