import type { CollectionConfig } from 'payload'

export const Orders: CollectionConfig = {
  slug: 'orders',
  admin: {
    useAsTitle: 'orderNumber',
    defaultColumns: ['orderNumber', 'customerEmail', 'total', 'status', 'createdAt'],
  },
  access: {
    // Дозволяємо адмінам та менеджерам бачити ВСІ замовлення,
    // а покупцям - лише свої.
    read: ({ req: { user } }) => {
      if (user?.role === 'admin' || user?.role === 'manager') return true
      if (user) return { customer: { equals: user.id } }
      return false
    },
    // Створювати замовлення може будь-хто (навіть гість)
    create: () => true,
    // Оновлювати можуть лише адміни та менеджери
    update: ({ req: { user } }) => {
      return user?.role === 'admin' || user?.role === 'manager'
    },
    // Видаляти можуть лише адміни
    delete: ({ req: { user } }) => {
      return user?.role === 'admin'
    },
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
