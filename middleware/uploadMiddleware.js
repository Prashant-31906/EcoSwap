const multer = require('multer');
const path = require('path');

// File ko kahan aur kis naam se save karna hai, ye set karo
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    // Files 'public/uploads/avatars' folder me save hongi
    cb(null, 'public/uploads/avatars/');
  },
  filename: function (req, file, cb) {
    // File ka unique naam rakho taaki overwrite na ho
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, req.user.id + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

// Sirf image files (png, jpg, jpeg) ko hi allow karo
const fileFilter = (req, file, cb) => {
  if (file.mimetype === 'image/jpeg' || file.mimetype === 'image/png' || file.mimetype === 'image/jpg') {
    cb(null, true);
  } else {
    cb(new Error('Only JPEG, JPG, and PNG files are allowed!'), false);
  }
};

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 1024 * 1024 * 5 // 5 MB file size limit
  },
  fileFilter: fileFilter
});

module.exports = upload;