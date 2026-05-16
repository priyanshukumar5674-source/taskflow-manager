const aiService = require('../services/aiService');

// @desc    Generate task description and priority from title
// @route   POST /api/v1/ai/generate-task
// @access  Private
exports.generateTask = async (req, res, next) => {
  try {
    const { title } = req.body;

    if (!title || title.trim().length === 0) {
      return res.status(400).json({ success: false, error: 'Please provide a task title to generate details from.' });
    }

    const aiResult = await aiService.generateTaskDetails(title);

    res.json({
      success: true,
      data: aiResult
    });
  } catch (error) {
    next(error);
  }
};
