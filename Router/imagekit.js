// backend/routes/imagekit.js
const express = require('express');
const router = express.Router();
const ImageKit = require('imagekit');
require('dotenv').config();


const privateofkey = process.env.PRIVATE_KEY_IMAGE

const imagekit = privateofkey ? new ImageKit({
  publicKey: "public_pxbUbZQmz2LGTkhrvGgUMelJZbg=",
  privateKey:privateofkey,
  urlEndpoint: "https://ik.imagekit.io/adcig5jqr"
}) : null;

router.get('/auth', (req, res) => {
  if (!imagekit) {
    console.log('⚠️  IMAGEKIT API disabled (Dev Mode)');
    return res.status(503).json({ error: 'ImageKit service disabled in dev mode' });
  }
  const authParams = imagekit.getAuthenticationParameters();
  res.json(authParams);
});

module.exports = router;
