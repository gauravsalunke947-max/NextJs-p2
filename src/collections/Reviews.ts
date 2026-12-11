import type { Access, CollectionConfig } from 'payload'

import { anyone, hasRole, isAdminField, isAuthenticated } from '../access/roles'

const isAdminOrAuthor: Access = ({ req: { user } }) => {
  if (!user) return false
  if (hasRole(user, ['admin'])) return true
  return {
    buyer: { equals: user.id },
  }
}

export const Reviews: CollectionConfig = {
  slug: 'reviews',
  admin: {
    useAsTitle: 'id',
    defaultColumns: ['product', 'buyer', 'rating', 'verifiedPurchase'],
  },
  access: {
    read: anyone,
    create: isAuthenticated,
    update: isAdminOrAuthor,
    delete: isAdminOrAuthor,
  },
  hooks: {
    beforeChange: [
      ({ data, operation, req }) => {
        if (operation === 'create' && data && req.user && !hasRole(req.user, ['admin'])) {
          data.buyer = req.user.id
        }
        return data
      },
    ],
  },
  fields: [
    {
      name: 'product',
      type: 'relationship',
      relationTo: 'products',
      required: true,
    },
    {
      name: 'buyer',
      type: 'relationship',
      relationTo: 'users',
      required: true,
      defaultValue: ({ user }) => user?.id,
    },
    {
      name: 'rating',
      type: 'number',
      required: true,
      min: 1,
      max: 5,
    },
    {
      name: 'comment',
      type: 'textarea',
    },
    {
      name: 'verifiedPurchase',
      type: 'checkbox',
      defaultValue: false,
      access: {
        update: isAdminField,
      },
      admin: {
        position: 'sidebar',
      },
    },
  ],
}
