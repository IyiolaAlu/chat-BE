const Message = require("../model/messageModel");

exports.saveMessages = async ({ userId, room, content }) => {
  const message = await Message.create({
    user: userId,
    content: content,
    room: room,
  });
  const populated = await message.populate('user', 'firstName lastName')  // 👈 add this
  return populated;
};

exports.getRoomMessages = async (room) => {
  const message = await Message.find({ room: room })
  .populate('user', 'firstName lastName')
  .sort({ createdAt: 1 })
  return message; 
};
