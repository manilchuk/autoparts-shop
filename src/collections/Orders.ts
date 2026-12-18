import type { CollectionConfig } from 'payload'

export const Orders: CollectionConfig = {
  slug: 'orders',
  admin: {
    useAsTitle: 'orderNumber',
    defaultColumns: ['orderNumber', 'customerEmail', 'total', 'status', 'createdAt'],
  },
  access: {
    read: ({ req: { user } }) => {
      if (user?.role === 'admin' || user?.role === 'manager') return true
      if (user) return { customer: { equals: user.id } }
      return false
    },
    create: () => true,
    update: ({ req: { user } }) => {
      return user?.role === 'admin' || user?.role === 'manager'
    },
    delete: ({ req: { user } }) => {
      return user?.role === 'admin'
    },
  },
  hooks: {
    afterChange: [
      async ({ doc, previousDoc, operation, req }) => {
        // Спрацьовує лише при оновленні, коли статус змінився
        if (operation === 'update' && previousDoc?.status !== doc.status) {
          const statusLabels: Record<string, string> = {
            new: 'Нове',
            pending_payment: 'Очікує оплати',
            paid: 'Оплачено',
            processing: 'В обробці',
            shipped: 'Відправлено',
            completed: 'Виконано',
            cancelled: 'Скасовано',
            returned: 'Повернення',
          }

          const statusLabel = statusLabels[doc.status] || doc.status

          // Визначаємо email покупця
          let customerEmail = doc.customerEmail

          // Якщо email порожній, але є customer — беремо email з користувача
          if (!customerEmail && doc.customer) {
            try {
              const userId = typeof doc.customer === 'object' ? doc.customer.id : doc.customer
              const user = await req.payload.findByID({
                collection: 'users',
                id: userId,
              })
              customerEmail = user?.email
            } catch (err) {
              console.error('Failed to fetch user email for order:', doc.orderNumber, err)
            }
          }

          if (customerEmail) {
            try {
              const itemsHtml = doc.items
                .map(
                  (item: any) =>
                    `<tr>
                      <td style="padding: 8px; border-bottom: 1px solid #eee;">${item.productName}</td>
                      <td style="padding: 8px; border-bottom: 1px solid #eee; text-align: center;">${item.quantity}</td>
                      <td style="padding: 8px; border-bottom: 1px solid #eee; text-align: right;">${item.price * item.quantity} ₴</td>
                    </tr>`,
                )
                .join('')

              const emailHtml = `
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
                      <h2 style="color: #333; margin-top: 0;">Статус вашого замовлення змінено</h2>
                      <p style="color: #555;">Вітаємо, ${doc.customerName}!</p>
                      <p style="color: #555;">
                        Статус замовлення <strong>№${doc.orderNumber}</strong> змінено на:
                      </p>
                      <p style="font-size: 20px; font-weight: bold; color: #f58a1f; text-align: center; padding: 12px; background-color: #f9f9f9; border-radius: 8px;">
                        ${statusLabel}
                      </p>
                      
                      <h3 style="color: #333; margin-top: 24px;">Деталі замовлення:</h3>
                      <table style="width: 100%; border-collapse: collapse; margin-bottom: 16px;">
                        <thead>
                          <tr style="background-color: #f9f9f9;">
                            <th style="padding: 8px; text-align: left; border-bottom: 2px solid #ddd;">Товар</th>
                            <th style="padding: 8px; text-align: center; border-bottom: 2px solid #ddd;">К-сть</th>
                            <th style="padding: 8px; text-align: right; border-bottom: 2px solid #ddd;">Сума</th>
                          </tr>
                        </thead>
                        <tbody>
                          ${itemsHtml}
                        </tbody>
                      </table>
                      
                      <p style="color: #333; font-size: 18px; font-weight: bold; text-align: right;">
                        Разом: ${doc.total} ₴
                      </p>
                      
                      <p style="color: #555; margin-top: 24px;">
                        Якщо у вас виникли питання, зв'яжіться з нами за телефоном: +380 (67) 460-09-95
                      </p>
                    </div>
                    <div style="background-color: #1b1e24; padding: 16px; text-align: center;">
                      <p style="color: #888; font-size: 12px; margin: 0;">© ${new Date().getFullYear()} АГРОТЕХСЕЙЛ ПЛЮС. Всі права захищені.</p>
                    </div>
                  </div>
                </body>
                </html>
              `

              await req.payload.sendEmail({
                to: customerEmail,
                subject: `Замовлення №${doc.orderNumber} — статус: ${statusLabel}`,
                html: emailHtml,
              })

              console.log(
                `Status change email sent for order ${doc.orderNumber} to ${customerEmail}`,
              )
            } catch (emailError) {
              console.error('Failed to send status change email:', emailError)
            }
          }
        }

        return doc
      },
    ],
  },
  fields: [
    {
      name: 'orderNumber',
      type: 'text',
      required: true,
      unique: true,
      label: 'Номер замовлення',
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'customer',
      type: 'relationship',
      relationTo: 'users',
      label: 'Покупець',
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'customerEmail',
      type: 'email',
      required: true,
      label: 'Email покупця',
    },
    {
      name: 'customerName',
      type: 'text',
      required: true,
      label: "Ім'я покупця",
    },
    {
      name: 'customerPhone',
      type: 'text',
      required: true,
      label: 'Телефон',
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'new',
      options: [
        { label: 'Нове', value: 'new' },
        { label: 'Очікує оплати', value: 'pending_payment' },
        { label: 'Оплачено', value: 'paid' },
        { label: 'В обробці', value: 'processing' },
        { label: 'Відправлено', value: 'shipped' },
        { label: 'Виконано', value: 'completed' },
        { label: 'Скасовано', value: 'cancelled' },
        { label: 'Повернення', value: 'returned' },
      ],
      label: 'Статус',
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'items',
      type: 'array',
      required: true,
      label: 'Товари',
      fields: [
        {
          name: 'product',
          type: 'relationship',
          relationTo: 'products',
          required: true,
        },
        {
          name: 'productName',
          type: 'text',
          required: true,
          label: 'Назва (snapshot)',
        },
        {
          name: 'sku',
          type: 'text',
          required: true,
          label: 'SKU (snapshot)',
        },
        {
          name: 'price',
          type: 'number',
          required: true,
          label: 'Ціна (snapshot)',
        },
        {
          name: 'quantity',
          type: 'number',
          required: true,
          min: 1,
          label: 'Кількість',
        },
      ],
    },
    {
      name: 'total',
      type: 'number',
      required: true,
      label: 'Загальна сума',
    },
    {
      name: 'shippingAddress',
      type: 'textarea',
      label: 'Адреса доставки',
    },
    {
      name: 'paymentMethod',
      type: 'text',
      label: 'Спосіб оплати',
    },
    {
      name: 'comment',
      type: 'textarea',
      label: 'Коментар до замовлення',
    },
  ],
}
