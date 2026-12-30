import type { CollectionConfig } from 'payload'

export const Users: CollectionConfig = {
  slug: 'users',
  auth: {
    verify: {
      generateEmailSubject: () => 'Підтвердження реєстрації — АГРОТЕХСЕЙЛ ПЛЮС',
      generateEmailHTML: ({ token, user }) => {
        const verifyUrl = `${process.env.NEXT_PUBLIC_SERVER_URL}/verify?token=${token}`
        return `
          <!DOCTYPE html>
          <html>
          <head>
            <meta charset="utf-8">
          </head>
          <body style="font-family: Arial, sans-serif; background-color: #f5f5f5; margin: 0; padding: 20px;">
            <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 8px; overflow: hidden;">
              <div style="background-color: #1b1e24; padding: 24px; text-align: center;">
                <h1 style="color: #f58a1f; margin: 0; font-size: 24px;">АГРОТЕХСЕЙЛ ПЛЮС</h1>
              </div>
              <div style="padding: 24px;">
                <h2 style="color: #333; margin-top: 0;">Підтвердження реєстрації</h2>
                <p style="color: #555;">Вітаємо, ${user?.email || 'користувач'}!</p>
                <p style="color: #555;">Дякуємо за реєстрацію на нашому сайті. Щоб активувати акаунт, натисніть на посилання нижче:</p>
                <p style="text-align: center; margin: 24px 0;">
                  <a href="${verifyUrl}" style="display: inline-block; background-color: #f58a1f; color: #ffffff; padding: 14px 32px; border-radius: 8px; text-decoration: none; font-weight: bold;">
                    Підтвердити email
                  </a>
                </p>
                <p style="color: #888; font-size: 12px; margin-top: 24px;">
                  Якщо ви не реєструвалися на сайті, просто проігноруйте цей лист.
                </p>
                <p style="color: #888; font-size: 12px;">
                  Посилання дійсне протягом 24 годин.
                </p>
              </div>
              <div style="background-color: #1b1e24; padding: 16px; text-align: center;">
                <p style="color: #888; font-size: 12px; margin: 0;">© ${new Date().getFullYear()} АГРОТЕХСЕЙЛ ПЛЮС. Всі права захищені.</p>
              </div>
            </div>
          </body>
          </html>
        `
      },
    },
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
