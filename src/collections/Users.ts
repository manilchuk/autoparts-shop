import type { CollectionConfig } from 'payload'

export const Users: CollectionConfig = {
  slug: 'users',
  auth: {
    forgotPassword: {
      generateEmailSubject: () => 'Скидання паролю',
      generateEmailHTML: (args) => {
        if (!args) {
          return '<p>Помилка: не вдалося згенерувати лист.</p>'
        }
        const { token, user } = args
        const resetUrl = `${process.env.NEXT_PUBLIC_SERVER_URL}/reset-password?token=${token}`
        return `
          <p>Вітаємо, ${user?.email || 'користувач'}!</p>
          <p>Ви (або хтось інший) створили запит на скидання паролю для вашого облікового запису.</p>
          <p>Натисніть на посилання нижче, щоб завершити процес:</p>
          <p><a href="${resetUrl}">${resetUrl}</a></p>
          <p>Якщо ви не створювали цей запит, будь ласка, проігноруйте це повідомлення.</p>
        `
      },
    },
  },
  admin: {
    useAsTitle: 'email',
  },
  access: {
    create: () => true,
    read: ({ req: { user } }) => {
      if (user?.role === 'admin') return true
      if (user) return { id: { equals: user.id } }
      return false
    },
    update: ({ req: { user } }) => {
      if (user?.role === 'admin') return true
      if (user) return { id: { equals: user.id } }
      return false
    },
    delete: ({ req: { user } }) => user?.role === 'admin',
    admin: ({ req: { user } }) => {
      return user?.role === 'admin' || user?.role === 'manager'
    },
  },
  hooks: {
    beforeChange: [
      ({ req, operation, data }) => {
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
      access: {
        update: ({ req: { user } }) => user?.role === 'admin',
        create: ({ req: { user } }) => user?.role === 'admin',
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
