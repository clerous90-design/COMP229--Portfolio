const Service = require('../models/Service');

// GET /api/services
exports.findAll = async (req, res) => {
  try {
    const services = await Service.find().sort({ createdAt: 1 });
    res.json(services);
  } catch (err) {
    res.status(500).json({ message: err.message || 'Error retrieving services.' });
  }
};

// POST /api/services (Admin)
exports.create = async (req, res) => {
  try {
    const { title, description, category } = req.body;
    if (!title || !description) {
      return res.status(400).json({ message: 'Title and description are required.' });
    }

    const service = await Service.create({
      title,
      description,
      category,
    });
    res.status(201).json(service);
  } catch (err) {
    res.status(400).json({ message: err.message || 'Could not create service.' });
  }
};

// PUT /api/services/:id (Admin)
exports.update = async (req, res) => {
  try {
    const updated = await Service.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!updated) {
      return res.status(404).json({ message: 'Service not found.' });
    }
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message || 'Could not update service.' });
  }
};

// DELETE /api/services/:id (Admin)
exports.delete = async (req, res) => {
  try {
    const deleted = await Service.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Service not found.' });
    }
    res.json({ message: 'Service deleted successfully.' });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Could not delete service.' });
  }
};