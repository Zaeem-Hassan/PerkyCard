import express from 'express';
import { AuthenticatedRequest, authenticateToken, requireRole } from '../middleware/auth';
import { supabase } from '../lib/supabase';
import { v4 as uuidv4 } from 'uuid';

const router = express.Router();

// Apply authentication to all stamp routes
router.use(authenticateToken);

// Add stamp (QR code scan) - Customer facing
router.post('/scan', authenticateToken, async (req: AuthenticatedRequest, res) => {
  try {
    const { qrCode, customerEmail, customerPhone, location, notes } = req.body;

    if (!qrCode) {
      return res.status(400).json({ error: 'QR code is required' });
    }

    if (!customerEmail && !customerPhone) {
      return res.status(400).json({ error: 'Customer email or phone is required' });
    }

    // Find card by QR code
    const { data: card, error: cardError } = await supabase
      .from('cards')
      .select(`
        *,
        merchant:users!cards_merchantId_fkey(id, firstName, lastName, businessName)
      `)
      .eq('qrCode', qrCode)
      .single();

    if (cardError || !card) {
      return res.status(404).json({ error: 'Invalid QR code' });
    }

    if (!card.isActive) {
      return res.status(400).json({ error: 'Card is no longer active' });
    }

    // Check if card has expired
    if (card.validUntil && new Date() > new Date(card.validUntil)) {
      return res.status(400).json({ error: 'Card has expired' });
    }

    // Find or create customer
    let customer;
    if (customerEmail) {
      const { data: existingCustomer } = await supabase
        .from('customers')
        .select('*')
        .eq('merchantId', card.merchantId)
        .eq('email', customerEmail)
        .single();

      if (existingCustomer) {
        customer = existingCustomer;
      } else {
        const { data: newCustomer, error: createError } = await supabase
          .from('customers')
          .insert([{
            id: uuidv4(),
            email: customerEmail,
            merchantId: card.merchantId,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          }])
          .select()
          .single();

        if (createError) {
          return res.status(500).json({ error: 'Failed to create customer' });
        }
        customer = newCustomer;
      }
    } else if (customerPhone) {
      const { data: existingCustomer } = await supabase
        .from('customers')
        .select('*')
        .eq('merchantId', card.merchantId)
        .eq('phone', customerPhone)
        .single();

      if (existingCustomer) {
        customer = existingCustomer;
      } else {
        const { data: newCustomer, error: createError } = await supabase
          .from('customers')
          .insert([{
            id: uuidv4(),
            phone: customerPhone,
            merchantId: card.merchantId,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          }])
          .select()
          .single();

        if (createError) {
          return res.status(500).json({ error: 'Failed to create customer' });
        }
        customer = newCustomer;
      }
    }

    if (!customer) {
      return res.status(500).json({ error: 'Failed to find or create customer' });
    }

    // Check current stamp count for this customer and card
    const { count: currentStamps } = await supabase
      .from('stamps')
      .select('*', { count: 'exact', head: true })
      .eq('cardId', card.id)
      .eq('customerId', customer.id);

    const currentStampsCount = currentStamps || 0;

    if (currentStampsCount >= card.totalStamps) {
      return res.status(400).json({ 
        error: 'Card already completed',
        message: 'This card is already full! Please redeem your reward.',
        completed: true
      });
    }

    // Create new stamp
    const { data: stamp, error: stampError } = await supabase
      .from('stamps')
      .insert([{
        id: uuidv4(),
        stampNumber: currentStampsCount + 1,
        cardId: card.id,
        customerId: customer.id,
        location: location || null,
        notes: notes || null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }])
      .select()
      .single();

    if (stampError) {
      return res.status(500).json({ error: 'Failed to create stamp' });
    }

    // Check if card is now complete
    const isComplete = currentStampsCount + 1 >= card.totalStamps;

    // Create analytics record
    await supabase.from('analytics').insert([{
      id: uuidv4(),
      eventType: 'STAMP_ADDED',
      eventData: {
        cardId: card.id,
        customerId: customer.id,
        stampNumber: currentStampsCount + 1,
        location: location || null,
        completed: isComplete
      },
      merchantId: card.merchantId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }]);

    res.json({
      message: 'Stamp added successfully',
      stamp,
      card: {
        title: card.title,
        currentStamps: currentStampsCount + 1,
        totalStamps: card.totalStamps,
        isComplete
      },
      customer: {
        id: customer.id,
        email: customer.email,
        phone: customer.phone,
        firstName: customer.firstName,
        lastName: customer.lastName
      }
    });

  } catch (error) {
    console.error('Add stamp error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get stamps for a specific card (Merchant)
router.get('/card/:cardId', authenticateToken, requireRole(['MERCHANT']), async (req: AuthenticatedRequest, res) => {
  try {
    const merchantId = req.user!.id;
    const { cardId } = req.params;
    const { page = '1', limit = '50' } = req.query;

    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);
    const take = parseInt(limit as string);

    // Verify card belongs to merchant
    const { data: card, error: cardError } = await supabase
      .from('cards')
      .select('id')
      .eq('id', cardId)
      .eq('merchantId', merchantId)
      .single();

    if (cardError || !card) {
      return res.status(404).json({ error: 'Card not found' });
    }

    const { data: stamps, error: stampsError } = await supabase
      .from('stamps')
      .select(`
        *,
        customer:customers!stamps_customerId_fkey(
          id,
          email,
          phone,
          firstName,
          lastName
        )
      `)
      .eq('cardId', cardId)
      .order('createdAt', { ascending: false })
      .range(skip, skip + take - 1);

    const { count: total } = await supabase
      .from('stamps')
      .select('*', { count: 'exact', head: true })
      .eq('cardId', cardId);

    if (stampsError) {
      return res.status(500).json({ error: 'Failed to fetch stamps' });
    }

    res.json({
      stamps,
      pagination: {
        page: parseInt(page as string),
        limit: take,
        total: total || 0,
        pages: Math.ceil((total || 0) / take)
      }
    });

  } catch (error) {
    console.error('Get card stamps error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get stamps for a specific customer (Merchant)
router.get('/customer/:customerId', authenticateToken, requireRole(['MERCHANT']), async (req: AuthenticatedRequest, res) => {
  try {
    const merchantId = req.user!.id;
    const { customerId } = req.params;

    // Verify customer belongs to merchant
    const { data: customer, error: customerError } = await supabase
      .from('customers')
      .select('id')
      .eq('id', customerId)
      .eq('merchantId', merchantId)
      .single();

    if (customerError || !customer) {
      return res.status(404).json({ error: 'Customer not found' });
    }

    const { data: stamps, error: stampsError } = await supabase
      .from('stamps')
      .select(`
        *,
        card:cards!stamps_cardId_fkey(
          id,
          title,
          totalStamps,
          reward
        )
      `)
      .eq('customerId', customerId)
      .order('createdAt', { ascending: false });

    if (stampsError) {
      return res.status(500).json({ error: 'Failed to fetch stamps' });
    }

    res.json({ stamps });

  } catch (error) {
    console.error('Get customer stamps error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Redeem reward (when card is complete)
router.post('/redeem', authenticateToken, requireRole(['MERCHANT']), async (req: AuthenticatedRequest, res) => {
  try {
    const merchantId = req.user!.id;
    const { cardId, customerId, location, notes } = req.body;

    // Verify card belongs to merchant
    const { data: card, error: cardError } = await supabase
      .from('cards')
      .select('*')
      .eq('id', cardId)
      .eq('merchantId', merchantId)
      .single();

    if (cardError || !card) {
      return res.status(404).json({ error: 'Card not found' });
    }

    // Verify customer belongs to merchant
    const { data: customer, error: customerError } = await supabase
      .from('customers')
      .select('id')
      .eq('id', customerId)
      .eq('merchantId', merchantId)
      .single();

    if (customerError || !customer) {
      return res.status(404).json({ error: 'Customer not found' });
    }

    // Check current stamp count
    const { count: currentStamps } = await supabase
      .from('stamps')
      .select('*', { count: 'exact', head: true })
      .eq('cardId', cardId)
      .eq('customerId', customerId);

    const currentStampsCount = currentStamps || 0;

    if (currentStampsCount < card.totalStamps) {
      return res.status(400).json({ 
        error: 'Card not complete',
        message: `Card needs ${card.totalStamps - currentStampsCount} more stamps to be completed`
      });
    }

    // Delete all stamps for this customer and card (reset the card)
    const { error: deleteError } = await supabase
      .from('stamps')
      .delete()
      .eq('cardId', cardId)
      .eq('customerId', customerId);

    if (deleteError) {
      return res.status(500).json({ error: 'Failed to redeem reward' });
    }

    // Create analytics record
    await supabase.from('analytics').insert([{
      id: uuidv4(),
      eventType: 'REWARD_REDEEMED',
      eventData: {
        cardId,
        customerId,
        location: location || null,
        totalStamps: card.totalStamps
      },
      merchantId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }]);

    res.json({
      message: 'Reward redeemed successfully',
      card: {
        title: card.title,
        reward: card.reward,
        redeemedStamps: currentStampsCount
      }
    });

  } catch (error) {
    console.error('Redeem reward error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;