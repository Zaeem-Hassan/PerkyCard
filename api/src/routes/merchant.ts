import express from 'express';
import { supabase } from '../lib/supabase';
import { authenticateToken, AuthenticatedRequest, requireRole } from '../middleware/auth';
import cardRoutes from './cards';
import customerRoutes from './customers';
import stampRoutes from './stamps';

const router = express.Router();

// Apply authentication to all merchant routes
router.use(authenticateToken);
router.use(requireRole(['MERCHANT']));

// Get merchant dashboard stats
router.get('/dashboard', async (req: AuthenticatedRequest, res) => {
  try {
    const merchantId = req.user!.id;

    // Get total cards
    const { count: totalCards } = await supabase
      .from('cards')
      .select('*', { count: 'exact', head: true })
      .eq('merchantId', merchantId);

    // Get active cards
    const { count: activeCards } = await supabase
      .from('cards')
      .select('*', { count: 'exact', head: true })
      .eq('merchantId', merchantId)
      .eq('isActive', true);

    // Get total customers
    const { count: totalCustomers } = await supabase
      .from('customers')
      .select('*', { count: 'exact', head: true })
      .eq('merchantId', merchantId);

    // Get total stamps given
    const { count: totalStamps } = await supabase
      .from('stamps')
      .select('*', { count: 'exact', head: true })
      .eq('merchantId', merchantId);

    // Get recent activity (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const { count: recentStamps } = await supabase
      .from('stamps')
      .select('*', { count: 'exact', head: true })
      .eq('merchantId', merchantId)
      .gte('createdAt', thirtyDaysAgo.toISOString());

    // Get top performing cards
    const { data: topCards, error: topCardsError } = await supabase
      .from('cards')
      .select(`
        id,
        title,
        stamps (count)
      `)
      .eq('merchantId', merchantId)
      .order('stamps(count)', { ascending: false })
      .limit(5);

    if (topCardsError) {
      console.error('Top cards error:', topCardsError);
    }

    res.json({
      stats: {
        totalCards: totalCards || 0,
        activeCards: activeCards || 0,
        totalCustomers: totalCustomers || 0,
        totalStamps: totalStamps || 0,
        recentStamps: recentStamps || 0
      },
      topCards: (topCards || []).map(card => ({
        id: card.id,
        title: card.title,
        stampCount: card.stamps?.[0]?.count || 0
      }))
    });

  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get merchant profile
router.get('/profile', async (req: AuthenticatedRequest, res) => {
  try {
    const merchantId = req.user!.id;

    const { data: merchant, error } = await supabase
      .from('users')
      .select(`
        id,
        email,
        firstName,
        lastName,
        businessName,
        businessEmail,
        businessPhone,
        businessAddress,
        businessLogo,
        businessWebsite,
        subscriptionStatus,
        subscriptionEndDate,
        createdAt,
        updatedAt
      `)
      .eq('id', merchantId)
      .single();

    if (error || !merchant) {
      return res.status(404).json({ error: 'Merchant not found' });
    }

    res.json({ merchant });

  } catch (error) {
    console.error('Get merchant profile error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update merchant profile
router.put('/profile', async (req: AuthenticatedRequest, res) => {
  try {
    const merchantId = req.user!.id;
    const { businessName, businessEmail, businessPhone, businessAddress, businessLogo, businessWebsite } = req.body;

    const { data: merchant, error } = await supabase
      .from('users')
      .update({
        businessName,
        businessEmail,
        businessPhone,
        businessAddress,
        businessLogo,
        businessWebsite,
        updatedAt: new Date().toISOString()
      })
      .eq('id', merchantId)
      .select(`
        id,
        email,
        firstName,
        lastName,
        businessName,
        businessEmail,
        businessPhone,
        businessAddress,
        businessLogo,
        businessWebsite,
        subscriptionStatus,
        subscriptionEndDate,
        createdAt,
        updatedAt
      `)
      .single();

    if (error) {
      console.error('Profile update error:', error);
      return res.status(500).json({ error: 'Failed to update profile' });
    }

    res.json({
      message: 'Profile updated successfully',
      merchant
    });

  } catch (error) {
    console.error('Update merchant profile error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get merchant analytics
router.get('/analytics', async (req: AuthenticatedRequest, res) => {
  try {
    const merchantId = req.user!.id;
    const { startDate, endDate } = req.query;

    const start = startDate ? new Date(startDate as string) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const end = endDate ? new Date(endDate as string) : new Date();

    // Get analytics data
    const { data: analytics, error } = await supabase
      .from('analytics')
      .select('*')
      .eq('merchantId', merchantId)
      .gte('createdAt', start.toISOString())
      .lte('createdAt', end.toISOString())
      .order('createdAt', { ascending: false });

    if (error) {
      console.error('Analytics error:', error);
      return res.status(500).json({ error: 'Failed to fetch analytics' });
    }

    // Group analytics by event type
    const analyticsByType = (analytics || []).reduce((acc, event) => {
      if (!acc[event.eventType]) {
        acc[event.eventType] = [];
      }
      acc[event.eventType].push(event);
      return acc;
    }, {} as Record<string, typeof analytics>);

    res.json({
      analytics: analytics || [],
      analyticsByType,
      dateRange: {
        start: start.toISOString(),
        end: end.toISOString()
      }
    });

  } catch (error) {
    console.error('Analytics error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create analytics event
router.post('/analytics', async (req: AuthenticatedRequest, res) => {
  try {
    const merchantId = req.user!.id;
    const { eventType, eventData } = req.body;

    if (!eventType) {
      return res.status(400).json({ error: 'Event type is required' });
    }

    const { data: analytics, error } = await supabase
      .from('analytics')
      .insert([{
        id: crypto.randomUUID(),
        merchantId,
        eventType,
        eventData: eventData || null,
        createdAt: new Date().toISOString()
      }])
      .single();

    if (error) {
      console.error('Analytics creation error:', error);
      return res.status(500).json({ error: 'Failed to create analytics event' });
    }

    res.status(201).json({
      message: 'Analytics event created successfully',
      analytics
    });

  } catch (error) {
    console.error('Analytics creation error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Mount sub-routes
router.use('/cards', cardRoutes);
router.use('/customers', customerRoutes);
router.use('/stamps', stampRoutes);

export default router;