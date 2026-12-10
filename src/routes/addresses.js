import { Hono } from 'hono';
import { optionalAuthenticate } from '../middleware/auth.js';

export const addressRoutes = new Hono();

addressRoutes.use('*', optionalAuthenticate);

function getAddressUserId(c) {
  const user = c.get('user');
  if (user && user.id) return user.id;
  const customId = c.req.header('x-user-id') || c.req.query('userId');
  return customId || 'user-budi';
}

function normalizeAddress(a) {
  if (!a) return a;
  const recipient = a.recipient || a.recipientName || '';
  const street = a.street || a.addressLine || '';
  const isDefault = a.isDefault !== undefined ? Boolean(a.isDefault) : (a.isPrimary !== undefined ? Boolean(a.isPrimary) : false);
  const label = a.label || (isDefault ? 'Rumah' : 'Alamat');
  return {
    ...a,
    id: a.id,
    label,
    recipient,
    recipientName: recipient,
    phone: a.phone || '',
    street,
    addressLine: street,
    city: a.city || 'Jakarta',
    postalCode: a.postalCode || '10000',
    isDefault,
    isPrimary: isDefault,
    createdAt: a.createdAt || new Date().toISOString(),
    updatedAt: a.updatedAt || new Date().toISOString()
  };
}

// GET /api/addresses
addressRoutes.get('/', async (c) => {
  const store = c.get('store');
  const userId = getAddressUserId(c);
  const rawAddresses = store.getAddresses(userId);
  const addresses = rawAddresses.map(normalizeAddress);
  return c.json({
    total: addresses.length,
    data: addresses,
    addresses
  });
});

// GET /api/addresses/:id
addressRoutes.get('/:id', async (c) => {
  const store = c.get('store');
  const userId = getAddressUserId(c);
  const addressId = c.req.param('id');
  const raw = store.getAddressById(userId, addressId);

  if (!raw) {
    return c.json(
      {
        error: 'Alamat tidak ditemukan',
        code: 'ADDRESS_NOT_FOUND'
      },
      404
    );
  }

  const address = normalizeAddress(raw);
  return c.json({
    ...address,
    data: address,
    address
  });
});

// POST /api/addresses
addressRoutes.post('/', async (c) => {
  const store = c.get('store');
  const userId = getAddressUserId(c);
  const body = await c.req.json().catch(() => ({}));

  const recipient = body.recipient || body.recipientName;
  const phone = body.phone;
  const street = body.street || body.addressLine;
  const city = body.city || 'Jakarta';
  const postalCode = body.postalCode || '10000';
  const label = body.label || 'Rumah';
  const isDefault = body.isDefault !== undefined ? Boolean(body.isDefault) : (body.isPrimary !== undefined ? Boolean(body.isPrimary) : false);

  if (!recipient || !phone || !street) {
    return c.json(
      {
        error: 'recipient (atau recipientName), phone, dan street (atau addressLine) wajib diisi',
        code: 'VALIDATION_ERROR'
      },
      400
    );
  }

  const rawAddress = store.addAddress(userId, {
    label,
    recipient,
    recipientName: recipient,
    phone,
    street,
    addressLine: street,
    city,
    postalCode,
    isDefault,
    isPrimary: isDefault
  });

  const newAddress = normalizeAddress(rawAddress);

  return c.json(
    {
      message: 'Alamat berhasil ditambahkan',
      ...newAddress,
      data: newAddress,
      address: newAddress
    },
    201
  );
});

// PUT & PATCH /api/addresses/:id
async function handleUpdateAddress(c) {
  const store = c.get('store');
  const userId = getAddressUserId(c);
  const addressId = c.req.param('id');
  const body = await c.req.json().catch(() => ({}));

  const updateData = {
    ...body,
    recipientName: body.recipientName || body.recipient,
    recipient: body.recipient || body.recipientName,
    addressLine: body.addressLine || body.street,
    street: body.street || body.addressLine,
    isPrimary: body.isPrimary !== undefined ? Boolean(body.isPrimary) : (body.isDefault !== undefined ? Boolean(body.isDefault) : undefined),
    isDefault: body.isDefault !== undefined ? Boolean(body.isDefault) : (body.isPrimary !== undefined ? Boolean(body.isPrimary) : undefined)
  };

  const updatedRaw = store.updateAddress(userId, addressId, updateData);

  if (!updatedRaw) {
    return c.json(
      {
        error: 'Alamat tidak ditemukan',
        code: 'ADDRESS_NOT_FOUND'
      },
      404
    );
  }

  const updated = normalizeAddress(updatedRaw);

  return c.json({
    message: 'Alamat berhasil diperbarui',
    ...updated,
    data: updated,
    address: updated
  });
}

addressRoutes.put('/:id', handleUpdateAddress);
addressRoutes.patch('/:id', handleUpdateAddress);

// DELETE /api/addresses/:id
addressRoutes.delete('/:id', async (c) => {
  const store = c.get('store');
  const userId = getAddressUserId(c);
  const addressId = c.req.param('id');

  const deleted = store.deleteAddress(userId, addressId);

  if (!deleted) {
    return c.json(
      {
        error: 'Alamat tidak ditemukan',
        code: 'ADDRESS_NOT_FOUND'
      },
      404
    );
  }

  return c.json({
    message: 'Alamat berhasil dihapus'
  });
});
