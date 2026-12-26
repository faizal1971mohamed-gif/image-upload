const multer = require('multer');
const path = require('path');
const fs = require('fs');

const dir = path.join(__dirname, 'uploads');
fs.mkdirSync(dir, { recursive: true });

// the file extension comes from the checked mime type, never from the original file name
const EXT = { 'image/png': '.png', 'image/jpeg': '.jpg', 'image/gif': '.gif', 'image/webp': '.webp' };

const upload = multer({
  storage: multer.diskStorage({
    destination: dir,
    filename: (req, file, cb) => cb(null, Date.now() + '-' + Math.round(Math.random() * 1e9) + EXT[file.mimetype]),
  }),
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (EXT[file.mimetype]) return cb(null, true);
    cb(Object.assign(new Error('Only png, jpg, gif or webp images are allowed'), { status: 400 }));
  },
});

module.exports = { dir, upload };
