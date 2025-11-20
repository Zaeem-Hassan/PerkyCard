import express from 'express';
import { supabase } from '../lib/supabase';
import { AuthenticatedRequest, authenticateToken, requireRole } from '../middleware/auth';

const router = express.Router();

// Apply authentication to all customer routes
router.use(authenticateToken);
router.use(requireRole(['MERCHANT']));

// Get all customers for merchant
router.get('/', async (req: AuthenticatedRequest, res) => {
  try {
    const merchantId = req.user!.id;
    const { search, page = '1', limit = '50' } = req.query;

    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const offset = (pageNum - 1) * limitNum;

    let query = supabase
      .from('customers')
      .select(`
        *,
        stamps (count)
      `)
      .eq('merchantId', merchantId)
      .order('createdAt', { ascending: false })
      .range(offset, offset + limitNum - 1);

    // Add search filter if provided
    if (search) {
      const searchTerm = search as string;
      query = query.or(`firstName.ilike.%${searchTerm}%,lastName.ilike.%${searchTerm}%,email.ilike.%${searchTerm}%,phone.ilike.%${searchTerm}%`);
    }

    const { data: customers, error, count } = await query;

    if (error) {
      console.error('Get customers error:', error);
      return res.status(500).json({ error: 'Failed to fetch customers' });
    }

    res.json({
      customers: (customers || []).map(customer => ({
        ...customer,
        stampCount: customer.stamps?.[0]?.count || 0
      })),
      pagination: {
        page: pageNum,
        limit: limitNum,
        total: count || 0,
        pages: Math.ceil((count || 0) / limitNum)
      }
    });

  } catch (error) {
    console.error('Get customers error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get single customer
router.get('/:id', async (req: AuthenticatedRequest, res) => {
  try {
    const merchantId = req.user!.id;
    const { id } = req.params;

    const { data: customer, error } = await supabase
      .from('customers')
      .select(`
        *,
        stamps (
          *,
          cards (
            id,
            title,
            reward
          )
        )
      `)
      .eq('id', id)
      .eq('merchantId', merchantId)
      .single();

    if (error || !customer) {
      return res.status(404).json({ error: 'Customer not found' });
    }

    res.json({ 
      customer: {
        ...customer,
        stampCount: customer.stamps?.length || 0
      }
    });

  } catch (error) {
    console.error('Get customer error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create customer
router.post('/', async (req: AuthenticatedRequest, res) => {
  try {
    const merchantId = req.user!.id;
    const { email, phone, firstName, lastName, dateOfBirth, notes } = req.body;

    if (!email && !phone) {
      return res.status(400).json({ error: 'Either email or phone is required' });
    }

    // Check if customer already exists with email
    if (email) {
      const { data: existingCustomer } = await supabase
        .from('customers')
        .select('id')
        .eq('merchantId', merchantId)
        .eq('email', email)
        .single();

      if (existingCustomer) {
        return res.status(400).json({ error: 'Customer with this email already exists' });
      }
    }

    const { data: customer, error } = await supabase
      .from('customers')
      .insert([{
        id: crypto.randomUUID(),
        email,
        phone,
        firstName,
        lastName,
        dateOfBirth: dateOfBirth ? new Date(dateOfBirth).toISOString() : null,
        notes,
        merchantId,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }])
      .select()
      .single();

    if (error) {
      console.error('Create customer error:', error);
      return res.status(500).json({ error: 'Failed to create customer' });
    }

    // Log analytics event
    await supabase
      .from('analytics')
      .insert([{
        id: crypto.randomUUID(),
        merchantId,
        eventType: 'CUSTOMER_CREATED',
        eventData: { customerId: customer.id, email: customer.email },
        createdAt: new Date().toISOString()
      }]);

    res.status(201).json({
      message: 'Customer created successfully',
      customer
    });

  } catch (error) {
    console.error('Create customer error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update customer
router.put('/:id', async (req: AuthenticatedRequest, res) => {
  try {
    const merchantId = req.user!.id;
    const { id } = req.params;
    const { email, phone, firstName, lastName, dateOfBirth, notes } = req.body;

    // Check if customer exists and belongs to merchant
    const { data: existingCustomer, error: checkError } = await supabase
      .from('customers')
      .select('id')
      .eq('id', id)
      .eq('merchantId', merchantId)
      .single();

    if (checkError || !existingCustomer) {
      return res.status(404).json({ error: 'Customer not found' });
    }

    const { data: customer, error } = await supabase
      .from('customers')
      .update({
        email,
        phone,
        firstName,
        lastName,
        dateOfBirth: dateOfBirth ? new Date(dateOfBirth).toISOString() : null,
        notes,
        updatedAt: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Update customer error:', error);
      return res.status(500).json({ error: 'Failed to update customer' });
    }

    // Log analytics event
    await supabase
      .from('analytics')
      .insert([{
        id: crypto.randomUUID(),
        merchantId,
        eventType: 'CUSTOMER_UPDATED',
        eventData: { customerId: customer.id, email: customer.email },
        createdAt: new Date().toISOString()
      }]);

    res.json({
      message: 'Customer updated successfully',
      customer
    });

  } catch (error) {
    console.error('Update customer error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete customer
router.delete('/:id', async (req: AuthenticatedRequest, res) => {
  try {
    const merchantId = req.user!.id;
    const { id } = req.params;

    // Check if customer exists and belongs to merchant
    const { data: existingCustomer, error: checkError } = await supabase
      .from('customers')
      .select('id, email')
      .eq('id', id)
      .eq('merchantId', merchantId)
      .single();

    if (checkError || !existingCustomer) {
      return res.status(404).json({ error: 'Customer not found' });
    }

    const { error } = await supabase
      .from('customers')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Delete customer error:', error);
      return res.status(500).json({ error: 'Failed to delete customer' });
    }

    // Log analytics event
    await supabase
      .from('analytics')
      .insert([{
        id: crypto.randomUUID(),
        merchantId,
        eventType: 'CUSTOMER_DELETED',
        eventData: { customerId: id, email: existingCustomer.email },
        createdAt: new Date().toISOString()
      }]);

    res.json({ message: 'Customer deleted successfully' });

  } catch (error) {
    console.error('Delete customer error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;