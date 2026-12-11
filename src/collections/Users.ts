import type { CollectionConfig } from 'payload'

import { anyone, hasRole, isAdmin, isAdminField, isAdminOrSelf } from '../access/roles'

export const Users: CollectionConfig = {
  slug: 'users',
  admin: {
    useAsTitle: 'email',
    defaultColumns: ['name', 'email', 'role', 'storeName'],
  },
  auth: true,
  access: {
    create: anyone,
    read: isAdminOrSelf,
    update: isAdminOrSelf,
    delete: isAdmin,
    admin: ({ req: { user } }) => hasRole(user, ['admin', 'seller']),
  },
  hooks: {
    beforeChange: [
      async ({ data, operation, req }) => {
        if (operation === 'create' && data) {
          // Allow the very first user to become admin; otherwise prevent self-assigning admin.
          if (data.role === 'admin' && !hasRole(req.user, ['admin'])) {
            const existing = await req.payload.count({ collection: 'users' })
            if (existing.totalDocs > 0) {
              data.role = 'buyer'
            }
          }
          if (!data.role) {
            data.role = 'buyer'
          }
        }
        return data
      },
    ],
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
    },
    {
      name: 'role',
      type: 'select',
      required: true,
      defaultValue: 'buyer',
      saveToJWT: true,
      options: [
        { label: 'Admin', value: 'admin' },
        { label: 'Seller', value: 'seller' },
        { label: 'Buyer', value: 'buyer' },
      ],
      access: {
        update: isAdminField,
      },
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'phone',
      type: 'text',
    },
    {
      name: 'storeName',
      type: 'text',
      admin: {
        condition: (data) => data?.role === 'seller',
      },
    },
    {
      name: 'storeDescription',
      type: 'textarea',
      admin: {
        condition: (data) => data?.role === 'seller',
      },
    },
    {
      name: 'isVerifiedSeller',
      type: 'checkbox',
      defaultValue: false,
      access: {
        update: isAdminField,
      },
      admin: {
        position: 'sidebar',
        condition: (data) => data?.role === 'seller',
      },
    },
  ],
  versions: false,
}
