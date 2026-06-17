const Module = require('../models/Module');

const getModules = async (req, res) => {
  const modules = await Module.find({}).sort('order');
  res.json(modules);
};

const getModuleById = async (req, res) => {
  const module = await Module.findById(req.params.id);
  if (module) {
    res.json(module);
  } else {
    res.status(404).json({ message: 'Module not found' });
  }
};

const createModule = async (req, res) => {
  const { title, topic, content, order, description, points } = req.body;
  const module = new Module({ title, topic, content, order, description, points });
  const createdModule = await module.save();
  res.status(201).json(createdModule);
};

const updateModule = async (req, res) => {
  const { title, topic, content, order, description, points } = req.body;
  const module = await Module.findById(req.params.id);

  if (module) {
    module.title = title || module.title;
    module.topic = topic || module.topic;
    module.content = content || module.content;
    module.order = order || module.order;
    module.description = description || module.description;
    module.points = points !== undefined ? points : module.points;

    const updatedModule = await module.save();
    res.json(updatedModule);
  } else {
    res.status(404).json({ message: 'Module not found' });
  }
};

const deleteModule = async (req, res) => {
  const module = await Module.findById(req.params.id);
  if (module) {
    await module.deleteOne();
    res.json({ message: 'Module removed' });
  } else {
    res.status(404).json({ message: 'Module not found' });
  }
};

module.exports = { getModules, getModuleById, createModule, updateModule, deleteModule };
