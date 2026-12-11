import type { Access, CollectionConfig, Where } from 'payload'

import { hasRole, isAdminOrSeller } from '../access/roles'
import { slugField } from '../fields/slug'

const canReadProducts: Access = ({ req: { user } }) => {
  if (hasRole(user, ['admin'])) return true
  if (hasRole(user, ['seller']) && user) {
    const query: Where = {
      or: [{ status: { equals: 'published' } }, { seller: { equals: user.id } }],
    }
    return query
  }
  return {
    status: { equals: 'published' },
  }
}

const isAdminOrProductSeller: Access = ({ req: { user } }) => {
  if (!user) return false
  if (hasRole(user, ['admin'])) return true
  if (hasRole(user, ['seller'])) {
    return {
      seller: { equals: user.id },
    }
  }
  return false
}

export const Products: CollectionConfig = {
  slug: 'products',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'price', 'stock', 'status', 'seller'],
  },
  access: {
    read: canReadProducts,
    create: isAdminOrSeller,
    update: isAdminOrProductSeller,
    delete: isAdminOrProductSeller,
  },
  hooks: {
    beforeChange: [
      ({ data, operation, req }) => {
        if (operation === 'create' && req.user && !hasRole(req.user, ['admin'])) {
          data.seller = req.user.id
        }
        return data
      },
    ],
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
    },
    slugField('title'),
    {
      name: 'description',
      type: 'richText',
    },
    {
      type: 'row',
      fields: [
        {
          name: 'price',
          type: 'number',
          required: true,
          min: 0,
        },
        {
          name: 'compareAtPrice',
          type: 'number',
          min: 0,
          admin: {
            description: 'Original price before discount (optional).',
          },
        },
        {
          name: 'stock',
          type: 'number',
          required: true,
          defaultValue: 0,
          min: 0,
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'sku',
          type: 'text',
          unique: true,
        },
        {
          name: 'trackInventory',
          type: 'checkbox',
          defaultValue: true,
        },
      ],
    },
    {
      name: 'images',
      type: 'upload',
      relationTo: 'media',
      hasMany: true,
    },
    {
      name: 'brand',
      type: 'relationship',
      relationTo: 'brands',
    },
    {
      name: 'categories',
      type: 'relationship',
      relationTo: 'categories',
      hasMany: true,
    },
    {
      name: 'variants',
      type: 'array',
      fields: [
        {
          name: 'name',
          type: 'text',
          required: true,
          admin: {
            placeholder: 'e.g. Red / Large',
          },
        },
        {
          name: 'sku',
          type: 'text',
        },
        {
          name: 'price',
          type: 'number',
          min: 0,
        },
        {
          name: 'stock',
          type: 'number',
          defaultValue: 0,
          min: 0,
        },
      ],
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'draft',
      options: [
        { label: 'Draft', value: 'draft' },
        { label: 'Published', value: 'published' },
        { label: 'Archived', value: 'archived' },
      ],
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'seller',
      type: 'relationship',
      relationTo: 'users',
      required: true,
      defaultValue: ({ user }) => user?.id,
      admin: {
        position: 'sidebar',
      },
    },
  ],
}
