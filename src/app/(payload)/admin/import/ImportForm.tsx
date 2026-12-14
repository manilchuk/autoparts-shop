'use client'

import { useState } from 'react'

export function ImportForm() {
  const [file, setFile] = useState<File | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [isExporting, setIsExporting] = useState(false)
  const [result, setResult] = useState<any>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!file) return
    setIsLoading(true)
    setResult(null)

    const formData = new FormData()
    formData.append('file', file)

    try {
      const res = await fetch('/api/import', {
        method: 'POST',
        body: formData,
      })
      const data = await res.json()
      setResult(data)
    } catch (err) {
      setResult({ error: "Помилка з'єднання" })
    } finally {
      setIsLoading(false)
    }
  }

  const handleExport = async () => {
    setIsExporting(true)
    try {
      const res = await fetch('/api/export')
      if (!res.ok) {
        const errorData = await res.json()
        throw new Error(errorData.error || 'Помилка експорту')
      }

      const blob = await res.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'products_export.xlsx'
      document.body.appendChild(a)
      a.click()
      a.remove()
      window.URL.revokeObjectURL(url)
    } catch (err: any) {
      alert(err.message)
    } finally {
      setIsExporting(false)
    }
  }

  return (
    <div>
      <form
        onSubmit={handleSubmit}
        style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}
      >
        <input
          type="file"
          accept=".xlsx, .xls"
          onChange={(e) => setFile(e.target.files?.[0] || null)}
          style={{
            padding: '10px',
            border: '1px solid #555',
            borderRadius: '4px',
            background: '#222',
            color: '#fff',
          }}
        />
        <button
          type="submit"
          disabled={!file || isLoading}
          style={{
            padding: '12px',
            background: '#3b82f6',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            opacity: isLoading ? 0.7 : 1,
          }}
        >
          {isLoading ? 'Обробка...' : 'Завантажити та Імпортувати'}
        </button>
      </form>

      <div style={{ marginTop: '20px', paddingTop: '20px', borderTop: '1px solid #444' }}>
        <p style={{ marginBottom: '10px', fontWeight: 'bold', color: '#fff' }}>Експорт каталогу</p>
        <button
          onClick={handleExport}
          disabled={isExporting}
          style={{
            padding: '12px',
            background: '#22c55e',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            opacity: isExporting ? 0.7 : 1,
          }}
        >
          {isExporting ? 'Експорт...' : 'Експортувати всі товари в XLSX'}
        </button>
      </div>

      {result && (
        <div
          style={{
            marginTop: '20px',
            padding: '20px',
            background: '#222',
            borderRadius: '8px',
            border: '1px solid #444',
            color: '#fff',
          }}
        >
          {result.error ? (
            <p style={{ color: '#ef4444', margin: 0 }}>{result.error}</p>
          ) : (
            <>
              <p style={{ margin: '0 0 8px 0', color: '#22c55e', fontWeight: 'bold' }}>
                Створено: {result.created}
              </p>
              <p style={{ margin: '0 0 8px 0', color: '#3b82f6', fontWeight: 'bold' }}>
                Оновлено: {result.updated}
              </p>
              {result.errors && result.errors.length > 0 && (
                <div style={{ marginTop: '12px', color: '#ef4444' }}>
                  <p style={{ margin: '0 0 8px 0', fontWeight: 'bold' }}>Помилки:</p>
                  <ul style={{ margin: 0, paddingLeft: '20px' }}>
                    {result.errors.map((err: string, i: number) => (
                      <li key={i} style={{ marginBottom: '4px' }}>
                        {err}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  )
}
