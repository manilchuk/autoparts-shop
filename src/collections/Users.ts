import type { CollectionConfig } from 'payload'

export const Users: CollectionConfig = {
  slug: 'users',
  auth: true,
  admin: {
    useAsTitle: 'email',
  },
  access: {
    // Дозволяємо створювати користувачів усім
    create: () => true,
    // Читати можуть лише авторизовані (або адміни)
    read: ({ req: { user } }) => {
      if (user?.role === 'admin') return true
      if (user) return { id: { equals: user.id } } // Бачать лише себе
      return false
    },
    // Оновлювати можуть лише адміни або сам користувач
    update: ({ req: { user } }) => {
      if (user?.role === 'admin') return true
      if (user) return { id: { equals: user.id } }
      return false
    },
    // Видаляти можуть лише адміни
    delete: ({ req: { user } }) => user?.role === 'admin',
  },
  hooks: {
    beforeChange: [
      ({ req, operation, data }) => {
        // Якщо це публічне створення (немає сесії), примусово ставимо роль 'customer'
        if (operation === 'create' && !req.user) {
          data.role = 'customer'
        }
        return data
      },
    ],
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
