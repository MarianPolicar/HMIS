import { Hono } from 'npm:hono';
import * as kv from './kv_store.tsx';

const app = new Hono();

// Get all shifts
app.get('/make-server-7b5040f6/shifts', async (c) => {
  try {
    const shifts = await kv.getByPrefix('shift:');
    return c.json({ 
      success: true, 
      data: shifts.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    });
  } catch (error) {
    console.error('Error fetching shifts:', error);
    return c.json({ success: false, error: 'Failed to fetch shifts' }, 500);
  }
});

// Get shift by ID
app.get('/make-server-7b5040f6/shifts/:id', async (c) => {
  try {
    const id = c.req.param('id');
    const shift = await kv.get(`shift:${id}`);
    
    if (!shift) {
      return c.json({ success: false, error: 'Shift not found' }, 404);
    }
    
    return c.json({ success: true, data: shift });
  } catch (error) {
    console.error('Error fetching shift:', error);
    return c.json({ success: false, error: 'Failed to fetch shift' }, 500);
  }
});

// Create new shift
app.post('/make-server-7b5040f6/shifts', async (c) => {
  try {
    const body = await c.req.json();
    const shiftId = `S${Date.now()}`;
    
    const newShift = {
      id: shiftId,
      ...body,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    await kv.set(`shift:${shiftId}`, newShift);
    
    return c.json({ success: true, data: newShift }, 201);
  } catch (error) {
    console.error('Error creating shift:', error);
    return c.json({ success: false, error: 'Failed to create shift' }, 500);
  }
});

// Update shift
app.put('/make-server-7b5040f6/shifts/:id', async (c) => {
  try {
    const id = c.req.param('id');
    const body = await c.req.json();
    
    const existingShift = await kv.get(`shift:${id}`);
    if (!existingShift) {
      return c.json({ success: false, error: 'Shift not found' }, 404);
    }
    
    const updatedShift = {
      ...existingShift,
      ...body,
      updatedAt: new Date().toISOString(),
    };
    
    await kv.set(`shift:${id}`, updatedShift);
    
    return c.json({ success: true, data: updatedShift });
  } catch (error) {
    console.error('Error updating shift:', error);
    return c.json({ success: false, error: 'Failed to update shift' }, 500);
  }
});

// Delete shift
app.delete('/make-server-7b5040f6/shifts/:id', async (c) => {
  try {
    const id = c.req.param('id');
    await kv.del(`shift:${id}`);
    return c.json({ success: true });
  } catch (error) {
    console.error('Error deleting shift:', error);
    return c.json({ success: false, error: 'Failed to delete shift' }, 500);
  }
});

// Get shifts by nurse
app.get('/make-server-7b5040f6/shifts/nurse/:nurseId', async (c) => {
  try {
    const nurseId = c.req.param('nurseId');
    const allShifts = await kv.getByPrefix('shift:');
    const nurseShifts = allShifts.filter(shift => shift.nurseId === nurseId);
    
    return c.json({ 
      success: true, 
      data: nurseShifts.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    });
  } catch (error) {
    console.error('Error fetching nurse shifts:', error);
    return c.json({ success: false, error: 'Failed to fetch nurse shifts' }, 500);
  }
});

// Get shifts by date range
app.post('/make-server-7b5040f6/shifts/range', async (c) => {
  try {
    const { startDate, endDate } = await c.req.json();
    const allShifts = await kv.getByPrefix('shift:');
    
    const filteredShifts = allShifts.filter(shift => {
      const shiftDate = new Date(shift.date);
      return shiftDate >= new Date(startDate) && shiftDate <= new Date(endDate);
    });
    
    return c.json({ 
      success: true, 
      data: filteredShifts.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    });
  } catch (error) {
    console.error('Error fetching shifts by range:', error);
    return c.json({ success: false, error: 'Failed to fetch shifts' }, 500);
  }
});

export default app;
