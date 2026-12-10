import { ImportForm } from './ImportForm'

export default function ImportPage() {
  return (
    <div style={{ padding: '40px', maxWidth: '800px', margin: '0 auto' }}>
      <h1>Імпорт товарів з Excel</h1>
      <p style={{ marginBottom: '20px', color: '#666' }}>
        Завантажте файл .xlsx. Оновлення відбуватиметься за полем "Артикул" (SKU).
      </p>
      <ImportForm />
    </div>
  )
}
