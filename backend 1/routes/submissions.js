const express = require('express');
const router = express.Router();

const auth = require('../middleware/auth');
const roleMiddleware = require('../middleware/roleMiddleware');

const {
  submitCode,
  listSubmissionsForOwner,
  acceptSubmission,
  rejectSubmission,   // ✅ Added
  listMemberSubmissions
} = require('../controllers/submissionController');

// ✅ Member submits code
router.post(
  '/:clusterId',
  auth,
  submitCode
);

// ✅ Owner/Admin views all submissions
router.get(
  '/owner/:clusterId',
  auth,
  roleMiddleware('owner', 'admin'),
  listSubmissionsForOwner
);

// ✅ Owner/Admin accepts submission
router.post(
  '/accept/:id',
  auth,
  roleMiddleware('owner', 'admin'),
  acceptSubmission
);

// ✅ Owner/Admin rejects submission
router.post(
  '/reject/:id',
  auth,
  roleMiddleware('owner', 'admin'),
  rejectSubmission
);

// ✅ Member views own submissions
router.get(
  '/me/:clusterId',
  auth,
  listMemberSubmissions
);

module.exports = router;
