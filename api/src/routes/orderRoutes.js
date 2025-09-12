// Order Routes

const router = require('express').Router();
const { body, param } = require('express-validator');
const { validate } = require('../middleware/validate');
const { authRequired } = require('../middleware/auth');
const { requireRole } = require('../middleware/roles');
const {
  placeOrder,
  acceptOrder,
  cancelOrder,
  listOrders,
} = require('../controllers/orderController');

// List orders for dashboards
router.get('/', authRequired, listOrders);

// Place an order (beneficiary only)
router.post(
  '/',
  authRequired,
  requireRole('beneficiary'),
  body('mealId').isMongoId().withMessage('mealId must be a valid MongoId'),
  validate,
  placeOrder
);

// Accept an order (member only)
router.post(
  '/:id/accept',
  authRequired,
  requireRole('member'),
  param('id').isMongoId(),
  validate,
  acceptOrder
);

// Cancel a pending order (beneficiary or member involved)
router.post(
  '/:id/cancel',
  authRequired,
  param('id').isMongoId(),
  validate,
  cancelOrder
);

module.exports = router;


/**
 * @swagger
 * tags:
 *   - name: Orders
 *     description: Token-based orders & acceptance
 *
 * /orders:
 *   get:
 *     summary: List orders for the current user by role
 *     tags: [Orders]
 *     parameters:
 *       - name: role
 *         in: query
 *         schema: { type: string, enum: [member, beneficiary] }
 *     responses:
 *       200: { description: Array of orders }
 *       400: { description: Missing/invalid role query }
 *   post:
 *     summary: Place an order (beneficiary only) — spends 1 token and decrements meal qty
 *     tags: [Orders]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { type: object, properties: { mealId: { type: string } }, required: [mealId] }
 *     responses:
 *       201: { description: Order created (pending) }
 *       400: { description: Business rule error (e.g., insufficient tokens, no qty) }
 *
 * /orders/{id}/accept:
 *   post:
 *     summary: Accept an order (member only)
 *     tags: [Orders]
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Order accepted }
 *       404: { description: Order not found }
 *       409: { description: Order not pending }
 *
 * /orders/{id}/cancel:
 *   post:
 *     summary: Cancel a pending order (refund token & restock)
 *     tags: [Orders]
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Order cancelled }
 *       404: { description: Order not found }
 *       409: { description: Order not pending }
 */