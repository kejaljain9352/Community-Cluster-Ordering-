const User = require('../models/User');
const Cluster = require('../models/Cluster');
const Submission = require('../models/Submission');

exports.getStats = async (req, res) => {
  try {

    const totalUsers = await User.countDocuments();

    const totalClusters = await Cluster.countDocuments();

    const totalSubmissions = await Submission.countDocuments();

    const acceptedSubmissions =
      await Submission.countDocuments({
        acceptedByOwner: true
      });

    const pendingSubmissions =
      await Submission.countDocuments({
        acceptedByOwner: false
      });

    res.json({
      success: true,
      totalUsers,
      totalClusters,
      totalSubmissions,
      acceptedSubmissions,
      pendingSubmissions
    });

  } catch (err) {

    res.status(500).json({
      success: false,
      message: err.message
    });

  }
};