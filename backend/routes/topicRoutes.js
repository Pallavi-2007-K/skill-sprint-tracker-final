const express = require('express');
const router = express.Router();
const Topic = require('../models/Topic');
const mongoose = require('mongoose');

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const CONFIDENCE_VALUES = ['Need Revision', 'Practicing', 'Mastered'];
const PRIORITY_VALUES = ['Low', 'Medium', 'High'];
const CATEGORY_VALUES = [
  'React / Frontend',
  'Node / Express',
  'MongoDB / Database',
  'DSA / Problem Solving',
  'System Design',
];

const isValidResourceUrl = (value) => {
  if (value === '') return true;
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
};

const validateNumber = (value, fieldName) => {
  if (value === undefined) return null;
  if (value === null || value === '') {
    throw new Error(`${fieldName} must be a non-negative number`);
  }
  const number = Number(value);
  if (!Number.isFinite(number) || number < 0) {
    throw new Error(`${fieldName} must be a non-negative number`);
  }
  return number;
};

const isValidObjectId = (value) =>
  typeof value === 'string' &&
  /^[0-9a-fA-F]{24}$/.test(value) &&
  mongoose.Types.ObjectId.isValid(value);

router.get('/', async (req, res) => {
  try {
    const allTopics = await Topic.find().sort({ createdAt: -1 });

    const stats = {
      total: allTopics.length,
      needRevision: allTopics.filter((t) => t.confidence === 'Need Revision').length,
      practicing: allTopics.filter((t) => t.confidence === 'Practicing').length,
      mastered: allTopics.filter((t) => t.confidence === 'Mastered').length,
      totalEstimatedHours: allTopics.reduce((sum, t) => sum + (Number(t.estimatedHours) || 0), 0),
      totalHoursLogged: allTopics.reduce((sum, t) => sum + (Number(t.hoursLogged) || 0), 0),
    };

    const filter = {};
    if (req.query.confidence !== undefined && typeof req.query.confidence !== 'string') {
      return res.status(400).json({ message: 'Confidence filter must be a string' });
    }
    if (req.query.category !== undefined && typeof req.query.category !== 'string') {
      return res.status(400).json({ message: 'Category filter must be a string' });
    }
    if (
      typeof req.query.confidence === 'string' &&
      req.query.confidence !== 'All'
    ) {
      if (!CONFIDENCE_VALUES.includes(req.query.confidence)) {
        return res.status(400).json({ message: 'Invalid confidence filter' });
      }
      filter.confidence = req.query.confidence;
    }
    if (typeof req.query.category === 'string' && req.query.category !== 'All') {
      if (!CATEGORY_VALUES.includes(req.query.category)) {
        return res.status(400).json({ message: 'Invalid category filter' });
      }
      filter.category = req.query.category;
    }
    if (req.query.q !== undefined && typeof req.query.q !== 'string') {
      return res.status(400).json({ message: 'Search query must be a string' });
    }
    if (typeof req.query.q === 'string' && req.query.q.trim()) {
      const regex = new RegExp(escapeRegex(req.query.q.trim()), 'i');
      filter.$or = [
        { title: regex },
        { notes: regex },
        { sprintName: regex },
        { category: regex },
      ];
    }

    const topics = await Topic.find(filter).sort({ createdAt: -1 });
    res.status(200).json({ topics, stats });
  } catch (error) {
    res.status(500).json({ message: 'Failed to load topics', error: error.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const {
      title,
      category,
      sprintName,
      priority,
      confidence,
      estimatedHours,
      hoursLogged,
      targetDate,
      resourceUrl,
      notes,
    } = req.body;

    if (typeof title !== 'string' || !title.trim() ||
        typeof category !== 'string' || !category.trim()) {
      return res.status(400).json({ message: 'Topic title and category are required' });
    }
    if (!CATEGORY_VALUES.includes(category.trim())) {
      return res.status(400).json({ message: 'Invalid category' });
    }
    if (priority !== undefined && !PRIORITY_VALUES.includes(priority)) {
      return res.status(400).json({ message: 'Invalid priority' });
    }
    if (confidence !== undefined && !CONFIDENCE_VALUES.includes(confidence)) {
      return res.status(400).json({ message: 'Invalid confidence' });
    }

    const parsedEstimatedHours = validateNumber(estimatedHours, 'Estimated hours');
    const parsedHoursLogged = validateNumber(hoursLogged, 'Logged hours');
    const normalizedResourceUrl =
      typeof resourceUrl === 'string' ? resourceUrl.trim() : '';
    if (!isValidResourceUrl(normalizedResourceUrl)) {
      return res.status(400).json({
        message: 'Resource URL must start with http:// or https://',
      });
    }

    const topic = await Topic.create({
      title: title.trim(),
      category: category.trim(),
      sprintName: typeof sprintName === 'string' && sprintName.trim()
        ? sprintName.trim()
        : 'Sprint 1',
      priority: priority || 'Medium',
      confidence: confidence || 'Need Revision',
      estimatedHours: parsedEstimatedHours ?? 2,
      hoursLogged: parsedHoursLogged ?? 0,
      targetDate: typeof targetDate === 'string' ? targetDate : '',
      resourceUrl: normalizedResourceUrl,
      notes: typeof notes === 'string' ? notes : '',
    });

    res.status(201).json(topic);
  } catch (error) {
    res.status(400).json({ message: 'Could not create topic', error: error.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid topic ID' });
    }

    const allowedFields = [
      'title',
      'category',
      'sprintName',
      'priority',
      'confidence',
      'estimatedHours',
      'hoursLogged',
      'targetDate',
      'resourceUrl',
      'notes',
    ];
    const updates = {};
    for (const field of allowedFields) {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) {
        updates[field] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ message: 'No valid topic fields provided' });
    }
    if (updates.title !== undefined) {
      if (typeof updates.title !== 'string' || !updates.title.trim()) {
        return res.status(400).json({ message: 'Topic title cannot be empty' });
      }
      updates.title = updates.title.trim();
    }
    if (updates.category !== undefined) {
      if (typeof updates.category !== 'string' || !CATEGORY_VALUES.includes(updates.category.trim())) {
        return res.status(400).json({ message: 'Invalid category' });
      }
      updates.category = updates.category.trim();
    }
    if (updates.priority !== undefined && !PRIORITY_VALUES.includes(updates.priority)) {
      return res.status(400).json({ message: 'Invalid priority' });
    }
    if (updates.confidence !== undefined && !CONFIDENCE_VALUES.includes(updates.confidence)) {
      return res.status(400).json({ message: 'Invalid confidence' });
    }
    if (updates.estimatedHours !== undefined) {
      updates.estimatedHours = validateNumber(updates.estimatedHours, 'Estimated hours');
    }
    if (updates.hoursLogged !== undefined) {
      updates.hoursLogged = validateNumber(updates.hoursLogged, 'Logged hours');
    }
    if (updates.resourceUrl !== undefined) {
      if (typeof updates.resourceUrl !== 'string') {
        return res.status(400).json({ message: 'Invalid resource URL' });
      }
      updates.resourceUrl = updates.resourceUrl.trim();
      if (!isValidResourceUrl(updates.resourceUrl)) {
        return res.status(400).json({
          message: 'Resource URL must start with http:// or https://',
        });
      }
    }
    if (updates.sprintName !== undefined && typeof updates.sprintName !== 'string') {
      return res.status(400).json({ message: 'Sprint name must be a string' });
    }
    if (updates.targetDate !== undefined && typeof updates.targetDate !== 'string') {
      return res.status(400).json({ message: 'Target date must be a string' });
    }
    if (updates.notes !== undefined && typeof updates.notes !== 'string') {
      return res.status(400).json({ message: 'Notes must be a string' });
    }

    const updatedTopic = await Topic.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    );

    if (!updatedTopic) {
      return res.status(404).json({ message: 'Topic not found' });
    }

    res.status(200).json(updatedTopic);
  } catch (error) {
    res.status(400).json({ message: 'Failed to update topic', error: error.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid topic ID' });
    }
    const deletedTopic = await Topic.findByIdAndDelete(req.params.id);

    if (!deletedTopic) {
      return res.status(404).json({ message: 'Topic not found' });
    }

    res.status(200).json({ message: 'Topic deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete topic', error: error.message });
  }
});

module.exports = router;