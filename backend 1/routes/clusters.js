const express = require('express');
const router = express.Router();

const auth = require('../middleware/auth');
const roleMiddleware = require('../middleware/roleMiddleware');

const {
  createCluster,
  getCluster,
  addMember,
  listClusters,
  searchClusters,
  deleteCluster
} = require('../controllers/clusterController');

// Create Cluster → Owner/Admin only
router.post(
  '/',
  auth,
  roleMiddleware('owner', 'admin'),
  createCluster
);

// List Clusters
router.get(
  '/',
  auth,
  listClusters
);

// Search Clusters
router.get(
  '/search',
  auth,
  searchClusters
);

// View Single Cluster
router.get(
  '/:id',
  auth,
  getCluster
);

// Add Member
router.post(
  '/:id/members',
  auth,
  roleMiddleware('owner', 'admin'),
  addMember
);

// Delete Cluster
router.delete(
  '/:id',
  auth,
  roleMiddleware('owner', 'admin'),
  deleteCluster
);

module.exports = router;