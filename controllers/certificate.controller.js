const Certificate = require('../models/Certificate');

// GET /api/certificates
exports.findAll = async (req, res) => {
  try {
    const certificates = await Certificate.find().sort({ createdAt: -1 });
    res.json(certificates);
  } catch (err) {
    res.status(500).json({ message: err.message || 'Error retrieving certificates.' });
  }
};

// POST /api/certificates (Admin)
exports.create = async (req, res) => {
  try {
    const { title, issuer, dateIssued, credentialUrl, description } = req.body;
    if (!title || !issuer) {
      return res.status(400).json({ message: 'Title and issuer are required.' });
    }

    const certificate = await Certificate.create({
      title,
      issuer,
      dateIssued,
      credentialUrl,
      description,
    });
    res.status(201).json(certificate);
  } catch (err) {
    res.status(400).json({ message: err.message || 'Could not create certificate.' });
  }
};

// PUT /api/certificates/:id (Admin)
exports.update = async (req, res) => {
  try {
    const updated = await Certificate.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!updated) {
      return res.status(404).json({ message: 'Certificate not found.' });
    }
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message || 'Could not update certificate.' });
  }
};

// DELETE /api/certificates/:id (Admin)
exports.delete = async (req, res) => {
  try {
    const deleted = await Certificate.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Certificate not found.' });
    }
    res.json({ message: 'Certificate deleted successfully.' });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Could not delete certificate.' });
  }
};