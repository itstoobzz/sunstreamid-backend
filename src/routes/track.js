// // routes/track.js
// const express = require('express');
// const router = express.Router();
// const axios = require('axios');

// router.post('/', async (req, res) => {
//   const { trackingId } = req.body;
//   if (!trackingId) return res.status(400).json({ ok:false, message:'Tracking ID required' });

//   try {
//     const apiKey = process.env.TRACK_API_KEY; // Add this to your .env
//     const response = await axios.post(
//       'https://api.17track.net/track/v1/track',
//       { numbers: [trackingId] },
//       { headers: { 'Content-Type':'application/json', '17TRACK-API-KEY': apiKey } }
//     );

//     res.json({ ok: true, data: response.data });
//   } catch (error) {
//   console.error(error.response?.data || error.message);
//   res.status(500).json({ ok:false, message: 'Failed to fetch tracking info' });
// }
// });

// module.exports = router;
