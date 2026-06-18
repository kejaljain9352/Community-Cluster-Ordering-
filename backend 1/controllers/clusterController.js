const Cluster = require('../models/Cluster');
const User = require('../models/User');

// ✅ Create Cluster with description
exports.createCluster = async (req, res) => {
  const { name, description } = req.body;
  try {
    const cluster = await Cluster.create({
      name,
      description,
      owner: req.user._id,
      members: [req.user._id]
    });
    res.json(cluster);
  } catch (err) {
    res.status(500).json({ error: 'Could not create' });
  }
};

// ✅ List Clusters
exports.listClusters = async (req, res) => {
  const clusters = await Cluster.find({ members: req.user._id })
    .populate('owner', 'name email');
  res.json(clusters);
};

// ✅ Get Cluster
exports.getCluster = async (req, res) => {
  const cluster = await Cluster.findById(req.params.id)
    .populate('owner', 'name email')
    .populate('members', 'name email');
  if (!cluster) return res.status(404).json({ error: 'Not found' });
  res.json(cluster);
};

// ✅ Add Member
exports.addMember = async (req, res) => {
  const { email } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ error: 'User not found' });

    const cluster = await Cluster.findById(req.params.id);
    if (!cluster) return res.status(404).json({ error: 'Cluster not found' });

    // only owner can add
    if (!cluster.owner.equals(req.user._id))
      return res.status(403).json({ error: 'Only owner can add members' });

    if (!cluster.members.includes(user._id)) cluster.members.push(user._id);
    await cluster.save();

    res.json(cluster);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

// ✅ Search Clusters
exports.searchClusters = async (req, res) => {
  try {
    const keyword = req.query.keyword || "";
    const clusters = await Cluster.find({
      name: { $regex: keyword, $options: "i" }
    });
    res.json(clusters);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ✅ Delete Cluster
exports.deleteCluster = async (req, res) => {
  try {
    const cluster = await Cluster.findById(req.params.id);
    if (!cluster) return res.status(404).json({ error: "Cluster not found" });

    if (!cluster.owner.equals(req.user._id))
      return res.status(403).json({ error: "Only owner can delete cluster" });

    await cluster.deleteOne();
    res.json({ message: "Cluster deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
