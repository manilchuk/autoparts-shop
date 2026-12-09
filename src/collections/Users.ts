import type { CollectionConfig } from 'payload'

export const Users: CollectionConfig = {
  slug: 'users',
  auth: true,
  admin: {
    useAsTitle: 'email',
  },
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'role',
      type: 'select',
      required: true,
      defaultValue: 'customer',
      options: [
        { label: 'Адміністратор', value: 'admin' },
        { label: 'Менеджер', value: 'manager' },
        { label: 'Покупець', value: 'customer' },
      ],
      label: 'Роль',
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'firstName',
      type: 'text',
      label: "Ім'я",
    },
    {
      name: 'lastName',
      type: 'text',
      label: 'Прізвище',
    },
    {
      name: 'phone',
      type: 'text',
      label: 'Телефон',
    },
  ],
}
