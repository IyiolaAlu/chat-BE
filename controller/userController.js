const User = require("../model/userModel");
const jwt = require("jsonwebtoken");

const maxAge = 3 * 24 * 60 * 60;
const createToken = (id, firstName) => {
  return jwt.sign({ id, firstName }, process.env.JWT_SECRET, {
    expiresIn: maxAge,
  });
};

exports.signUp = async (req, res, next) => {
  const { firstName, lastName, email, password } = req.body;

  try {
    const user = await User.create({ firstName, lastName, email, password });
    const token = createToken(user._id, user.firstName)

    const userData = user.toObject()
    delete userData.password
    res.status(201).json({user: userData, token});
    console.log(userData);
    console.log(token);
    
  } catch (error) {
    next(error);
  }
};

exports.login = async (req, res, next) => {
  const { email, password } = req.body;

  try {
    const user = await User.login(email, password);
     const token = createToken(user._id, user.firstName)

    const userData = user.toObject()
    delete userData.password
    res.status(201).json({user: userData, token});
    
    console.log(token);
  } catch (error) {
    next(error);
  }
};

exports.getUser = async (req, res, next)=>{
    
 const userId = req.user.id

 try {
    const user = await User.findById(userId).select('-password')
 if (!user) {
    return res.status(404).json({message: 'User not found'})
  }
  res.status(200).json(user)
 } catch (error) {
    next(error)
 }

}
