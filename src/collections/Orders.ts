import type { Access, CollectionConfig, Where } from 'payload'

import { hasRole, isAdmin, isAdminField, isAuthenticated } from '../access/roles'

const canReadOrders: Access = ({ req: { user } }) => {
  if (!user) return false
  if (hasRole(user, ['admin'])) return true
  if (hasRole(user, ['seller'])) {
    const query: Where = {
      or: [{ buyer: { equals: user.id } }, { 'items.seller': { equals: user.id } }],
    }
    return query
  }
  return {
    buyer: { equals: user.id },
  }
}

const canUpdateOrder: Access = ({ req: { user } }) => {
  if (!user) return false
  if (hasRole(user, ['admin'])) return true
  if (hasRole(user, ['seller'])) {
    return {
      'items.seller': { equals: user.id },
    }
  }
  return false
}

export const Orders: CollectionConfig = {
  slug: 'orders',
  admin: {
    useAsTitle: 'orderNumber',
    defaultColumns: ['orderNumber', 'buyer', 'totalAmount', 'paymentStatus', 'orderStatus'],
  },
  access: {
    read: canReadOrders,
    create: isAuthenticated,
    update: canUpdateOrder,
    delete: isAdmin,
  },
  hooks: {
    beforeChange: [
      ({ data, operation, req }) => {
        if (!data) return data
        if (operation === 'create') {
          if (!data.orderNumber) {
            data.orderNumber = `ORD-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`
          }
          if (req.user && !hasRole(req.user, ['admin'])) {
            data.buyer = req.user.id
          }
        }
        if (Array.isArray(data.items) && data.items.length > 0) {
          data.totalAmount = data.items.reduce(
            (sum: number, item: { priceAtPurchase?: number; quantity?: number }) =>
              sum + (item.priceAtPurchase ?? 0) * (item.quantity ?? 1),
            0,
          )
        }
        return data
      },
    ],
  },
  fields: [
    {
      name: 'orderNumber',
      type: 'text',
      required: true,
      unique: true,
      admin: {
        readOnly: true,
      },
    },
    {
      name: 'buyer',
      type: 'relationship',
      relationTo: 'users',
      required: true,
      defaultValue: ({ user }) => user?.id,
    },
    {
      name: 'items',
      type: 'array',
      required: true,
      minRows: 1,
      fields: [
        {
          name: 'product',
          type: 'relationship',
          relationTo: 'products',
          required: true,
        },
        {
          name: 'seller',
          type: 'relationship',
          relationTo: 'users',
          required: true,
        },
        {
          name: 'title',
          type: 'text',
          required: true,
        },
        {
          name: 'variantName',
          type: 'text',
        },
        {
          name: 'priceAtPurchase',
          type: 'number',
          required: true,
          min: 0,
        },
        {
          name: 'quantity',
          type: 'number',
          required: true,
          min: 1,
          defaultValue: 1,
        },
      ],
    },
    {
      name: 'shippingAddress',
      type: 'group',
      fields: [
        { name: 'fullName', type: 'text', required: true },
        { name: 'phone', type: 'text', required: true },
        { name: 'street', type: 'text', required: true },
        { name: 'city', type: 'text', required: true },
        { name: 'state', type: 'text', required: true },
        { name: 'postalCode', type: 'text', required: true },
        { name: 'country', type: 'text', required: true },
      ],
    },
    {
      name: 'totalAmount',
      type: 'number',
      required: true,
      min: 0,
      admin: {
        position: 'sidebar',
        readOnly: true,
      },
    },
    {
      name: 'paymentStatus',
      type: 'select',
      required: true,
      defaultValue: 'pending',
      access: {
        update: isAdminField,
      },
      options: [
        { label: 'Pending', value: 'pending' },
        { label: 'Paid', value: 'paid' },
        { label: 'Failed', value: 'failed' },
        { label: 'Refunded', value: 'refunded' },
      ],
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'orderStatus',
      type: 'select',
      required: true,
      defaultValue: 'processing',
      options: [
        { label: 'Processing', value: 'processing' },
        { label: 'Shipped', value: 'shipped' },
        { label: 'Delivered', value: 'delivered' },
        { label: 'Cancelled', value: 'cancelled' },
      ],
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'paymentIntentId',
      type: 'text',
      admin: {
        position: 'sidebar',
      },
    },
  ],
}
