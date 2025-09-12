// Order Controller

const Meal = require('../models/Meal');
const User = require('../models/User');
const Order = require('../models/Order');

// Beneficiary places an order (spend 1 token, decrement meal qty)
async function placeOrder(req, res) {
  try {
    const beneficiaryId = req.user.id;
    const { mealId } = req.body;

    // Atomically decrement meal qty if > 0 and return the meal doc
    const meal = await Meal.findOneAndUpdate(
      { _id: mealId, qtyAvailable: { $gt: 0 } },
      { $inc: { qtyAvailable: -1 } },
      { new: true, lean: true }
    );
    if (!meal) return res.status(400).json({ error: 'Meal unavailable' });

    // Decrement tokens only if beneficiary has >=1
    const ben = await User.findOneAndUpdate(
      { _id: beneficiaryId, role: 'beneficiary', tokenBalance: { $gte: 1 } },
      { $inc: { tokenBalance: -1 } },
      { new: true, lean: true }
    );
    if (!ben) {
      // Roll back meal decrement
      await Meal.updateOne({ _id: mealId }, { $inc: { qtyAvailable: +1 } });
      return res.status(400).json({ error: 'Insufficient tokens' });
    }

    const order = await Order.create({
      mealId,
      beneficiaryId,
      memberId: meal.memberId,
      status: 'pending',
      costTokens: 1,
    });

    return res.status(201).json(order);
  } catch (e) {
    return res.status(400).json({ error: e.message });
  }
}

// Member accepts an order (pending -> accepted)
async function acceptOrder(req, res) {
  try {
    const memberId = req.user.id;
    const { id } = req.params;

    const order = await Order.findOne({ _id: id, memberId });
    if (!order) return res.status(404).json({ error: 'Order not found' });
    if (order.status !== 'pending') return res.status(409).json({ error: 'Order not pending' });

    order.status = 'accepted';
    order.acceptedAt = new Date();
    await order.save();

    return res.json(order);
  } catch (e) {
    return res.status(400).json({ error: e.message });
  }
}

// Cancel a pending order -> refund tokens & restock qty
async function cancelOrder(req, res) {
  try {
    const actorId = req.user.id;
    const { id } = req.params;

    const order = await Order.findById(id);
    if (!order) return res.status(404).json({ error: 'Order not found' });
    if (order.status !== 'pending') return res.status(409).json({ error: 'Order not pending' });

    const isActor =
      order.beneficiaryId.toString() === actorId ||
      order.memberId.toString() === actorId;
    if (!isActor) return res.status(403).json({ error: 'Forbidden' });

    await User.updateOne(
      { _id: order.beneficiaryId },
      { $inc: { tokenBalance: +order.costTokens } }
    );
    await Meal.updateOne(
      { _id: order.mealId },
      { $inc: { qtyAvailable: +1 } }
    );

    order.status = 'cancelled';
    order.cancelledAt = new Date();
    await order.save();

    return res.json(order);
  } catch (e) {
    return res.status(400).json({ error: e.message });
  }
}

// Get orders by role (minimal dashboard feed)
async function listOrders(req, res) {
  try {
    const role = req.query.role;
    if (role === 'member') {
      const orders = await Order.find({ memberId: req.user.id })
        .sort({ createdAt: -1 })
        .populate('mealId', 'title')
        .lean();
      return res.json(orders);
    }
    if (role === 'beneficiary') {
      const orders = await Order.find({ beneficiaryId: req.user.id })
        .sort({ createdAt: -1 })
        .populate('mealId', 'title')
        .lean();
      return res.json(orders);
    }
    return res.status(400).json({ error: 'role query must be member|beneficiary' });
  } catch (e) {
    return res.status(400).json({ error: e.message });
  }
}

module.exports = { placeOrder, acceptOrder, cancelOrder, listOrders };