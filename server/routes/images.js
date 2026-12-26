const router = require('express').Router();
const fs = require('fs/promises');
const path = require('path');
const Image = require('../models/Image');
const { dir, upload } = require('../uploads');

router.get('/', async (req, res) => {
  res.json(await Image.find().sort('-createdAt'));
});

router.post('/', upload.single('image'), async (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'Choose an image to upload (field name: image)' });
  const image = await Image.create({
    originalName: req.file.originalname,
    filename: req.file.filename,
    size: req.file.size,
    url: '/uploads/' + req.file.filename,
  });
  res.status(201).json(image);
});

router.delete('/:id', async (req, res) => {
  const image = await Image.findByIdAndDelete(req.params.id);
  if (!image) return res.status(404).json({ message: 'Image not found' });
  await fs.unlink(path.join(dir, image.filename)).catch(() => {});
  res.json({ message: 'Image deleted' });
});

module.exports = router;
