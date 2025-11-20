import express from 'express';
import { supabase } from '../lib/supabase';
import { AuthenticatedRequest, authenticateToken, requireRole } from '../middleware/auth';
import QRCode from 'qrcode';

const router = express.Router();

// Apply authentication to all card routes
router.use(authenticateToken);
router.use(requireRole(['MERCHANT']));

// Get all cards for merchant
router.get('/', async (req: AuthenticatedRequest, res) => {
  try {
    const merchantId = req.user!.id;

    const { data: cards, error } = await supabase
      .from('cards')
      .select(`
        *,
        stamps (count)
      `)
      .eq('merchantId', merchantId)
      .order('createdAt', { ascending: false });

    if (error) {
      console.error('Get cards error:', error);
      return res.status(500).json({ error: 'Failed to fetch cards' });
    }

    res.json({ 
      cards: (cards || []).map(card => ({
        ...card,
        stampCount: card.stamps?.[0]?.count || 0
      }))
    });

  } catch (error) {
    console.error('Get cards error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get single card
router.get('/:id', async (req: AuthenticatedRequest, res) => {
  try {
    const merchantId = req.user!.id;
    const { id } = req.params;

    const { data: card, error } = await supabase
      .from('cards')
      .select(`
        *,
        stamps (count)
      `)
      .eq('id', id)
      .eq('merchantId', merchantId)
      .single();

    if (error || !card) {
      return res.status(404).json({ error: 'Card not found' });
    }

    res.json({ 
      card: {
        ...card,
        stampCount: card.stamps?.[0]?.count || 0
      }
    });

  } catch (error) {
    console.error('Get card error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create new card
router.post('/', async (req: AuthenticatedRequest, res) => {
  try {
    const merchantId = req.user!.id;
    const { 
      title, 
      description, 
      totalStamps, 
      reward,
      primaryColor,
      secondaryColor,
      backgroundColor,
      icon,
      validUntil
    } = req.body;

    // Validation
    if (!title || !totalStamps || !reward) {
      return res.status(400).json({ error: 'Title, total stamps, and reward are required' });
    }

    if (totalStamps < 1 || totalStamps > 20) {
      return res.status(400).json({ error: 'Total stamps must be between 1 and 20' });
    }

    // Generate unique QR code
    const qrCodeData = `perkycard-${merchantId}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    // Generate QR code image
    const qrCodeImage = await QRCode.toDataURL(qrCodeData);

    const { data: card, error } = await supabase
      .from('cards')
      .insert([{
        id: crypto.randomUUID(),
        title,
        description,
        totalStamps,
        reward,
        primaryColor: primaryColor || '#3B82F6',
        secondaryColor: secondaryColor || '#1E40AF',
        backgroundColor: backgroundColor || '#FFFFFF',
        icon,
        qrCode: qrCodeData,
        qrCodeImage,
        validUntil: validUntil ? new Date(validUntil).toISOString() : null,
        merchantId,
        isActive: true,
        isPublic: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }])
      .select()
      .single();

    if (error) {
      console.error('Create card error:', error);
      return res.status(500).json({ error: 'Failed to create card' });
    }

    // Log analytics event
    await supabase
      .from('analytics')
      .insert([{
        id: crypto.randomUUID(),
        merchantId,
        eventType: 'CARD_CREATED',
        eventData: { cardId: card.id, title: card.title },
        createdAt: new Date().toISOString()
      }]);

    res.status(201).json({
      message: 'Card created successfully',
      card
    });

  } catch (error) {
    console.error('Create card error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update card
router.put('/:id', async (req: AuthenticatedRequest, res) => {
  try {
    const merchantId = req.user!.id;
    const { id } = req.params;
    const { 
      title, 
      description, 
      totalStamps, 
      reward,
      primaryColor,
      secondaryColor,
      backgroundColor,
      icon,
      isActive,
      validUntil
    } = req.body;

    // Check if card exists and belongs to merchant
    const { data: existingCard, error: checkError } = await supabase
      .from('cards')
      .select('id')
      .eq('id', id)
      .eq('merchantId', merchantId)
      .single();

    if (checkError || !existingCard) {
      return res.status(404).json({ error: 'Card not found' });
    }

    const { data: card, error } = await supabase
      .from('cards')
      .update({
        title,
        description,
        totalStamps,
        reward,
        primaryColor,
        secondaryColor,
        backgroundColor,
        icon,
        isActive,
        validUntil: validUntil ? new Date(validUntil).toISOString() : null,
        updatedAt: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Update card error:', error);
      return res.status(500).json({ error: 'Failed to update card' });
    }

    // Log analytics event
    await supabase
      .from('analytics')
      .insert([{
        id: crypto.randomUUID(),
        merchantId,
        eventType: 'CARD_UPDATED',
        eventData: { cardId: card.id, title: card.title },
        createdAt: new Date().toISOString()
      }]);

    res.json({
      message: 'Card updated successfully',
      card
    });

  } catch (error) {
    console.error('Update card error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete card
router.delete('/:id', async (req: AuthenticatedRequest, res) => {
  try {
    const merchantId = req.user!.id;
    const { id } = req.params;

    // Check if card exists and belongs to merchant
    const { data: existingCard, error: checkError } = await supabase
      .from('cards')
      .select('id, title')
      .eq('id', id)
      .eq('merchantId', merchantId)
      .single();

    if (checkError || !existingCard) {
      return res.status(404).json({ error: 'Card not found' });
    }

    const { error } = await supabase
      .from('cards')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Delete card error:', error);
      return res.status(500).json({ error: 'Failed to delete card' });
    }

    // Log analytics event
    await supabase
      .from('analytics')
      .insert([{
        id: crypto.randomUUID(),
        merchantId,
        eventType: 'CARD_DELETED',
        eventData: { cardId: id, title: existingCard.title },
        createdAt: new Date().toISOString()
      }]);

    res.json({ message: 'Card deleted successfully' });

  } catch (error) {
    console.error('Delete card error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;