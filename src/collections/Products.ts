import type { CollectionConfig } from 'payload'

export const Products: CollectionConfig = {
  slug: 'products',
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'sku', 'price', 'stockQuantity', 'isPublished'],
  },
  access: {
    read: () => true,
    create: ({ req: { user } }) => {
      return user?.role === 'admin' || user?.role === 'manager'
    },
    update: ({ req: { user } }) => {
      return user?.role === 'admin' || user?.role === 'manager'
    },
    delete: ({ req: { user } }) => {
      return user?.role === 'admin'
    },
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
      label: 'Назва товару',
    },
    {
      name: 'sku',
      type: 'text',
      required: true,
      unique: true,
      label: 'SKU (артикул)',
      admin: {
        position: 'sidebar',
        description: 'Унікальний ідентифікатор для імпорту з Excel',
      },
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      label: 'Slug (URL)',
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'category',
      type: 'relationship',
      relationTo: 'categories',
      required: true,
      label: 'Категорія',
    },
    {
      name: 'brand',
      type: 'relationship',
      relationTo: 'brands',
      label: 'Бренд',
    },
    {
      name: 'price',
      type: 'number',
      required: true,
      min: 0,
      label: 'Ціна',
      admin: {
        description: 'У гривнях (UAH)',
      },
    },
    {
      name: 'oldPrice',
      type: 'number',
      min: 0,
      label: 'Стара ціна (для акцій)',
    },
    {
      name: 'stockQuantity',
      type: 'number',
      required: true,
      min: 0,
      defaultValue: 0,
      label: 'Залишок на складі',
    },
    {
      name: 'description',
      type: 'textarea',
      label: 'Опис товару',
    },
    {
      name: 'specifications',
      type: 'array',
      label: 'Характеристики',
      fields: [
        {
          name: 'key',
          type: 'text',
          required: true,
          label: 'Назва характеристики (напр. "Діаметр")',
        },
        {
          name: 'value',
          type: 'text',
          required: true,
          label: 'Значення (напр. "10 мм")',
        },
      ],
    },
    {
      name: 'width',
      type: 'number',
      label: 'Ширина профілю',
      admin: {
        description: 'Для фільтрації (наприклад, 205)',
      },
    },
    {
      name: 'height',
      type: 'number',
      label: 'Висота профілю',
      admin: {
        description: 'Для фільтрації (наприклад, 55)',
      },
    },
    {
      name: 'diameter',
      type: 'number',
      label: 'Діаметр',
      admin: {
        description: 'Для фільтрації (наприклад, 16)',
      },
    },
    {
      name: 'season',
      type: 'select',
      label: 'Сезон',
      options: [
        { label: 'Літня', value: 'літня' },
        { label: 'Зимова', value: 'зимова' },
        { label: 'Всесезонна', value: 'всесезонна' },
      ],
      admin: {
        description: 'Для фільтрації',
      },
    },
    {
      name: 'axis',
      type: 'text',
      label: 'Вісь',
      admin: {
        description: 'Для фільтрації (наприклад, рульова, ведуча)',
      },
    },
    {
      name: 'imageUrl',
      type: 'text',
      label: 'URL зображення (для імпорту)',
      admin: {
        description:
          'URL зображення, яке буде відображатися на сайті (якщо не завантажено через Media)',
      },
    },
    {
      name: 'images',
      type: 'array',
      label: 'Зображення (завантажені через Media)',
      fields: [
        {
          name: 'image',
          type: 'upload',
          relationTo: 'media',
          required: true,
        },
      ],
    },
    {
      name: 'isPublished',
      type: 'checkbox',
      defaultValue: false,
      label: 'Опубліковано',
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'meta',
      type: 'group',
      label: 'SEO',
      fields: [
        {
          name: 'title',
          type: 'text',
          label: 'Meta Title',
        },
        {
          name: 'description',
          type: 'textarea',
          label: 'Meta Description',
        },
      ],
    },
  ],
}
