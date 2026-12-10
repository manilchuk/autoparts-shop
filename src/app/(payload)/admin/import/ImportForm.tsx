'use client'

import { useState } from 'react'

export function ImportForm() {
  const [file, setFile] = useState<File | null>(null)
  const [isLoading, setIsLoading] = useState(false)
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
          style={{ padding: '10px', border: '1px solid #ccc', borderRadius: '4px' }}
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
          }}
        >
          {isLoading ? 'Обробка...' : 'Завантажити та Імпортувати'}
        </button>
      </form>

      {result && (
        <div
          style={{ marginTop: '20px', padding: '20px', background: '#f3f4f6', borderRadius: '8px' }}
        >
          {result.error ? (
            <p style={{ color: 'red' }}>{result.error}</p>
          ) : (
            <>
              <p>
                <strong>Створено:</strong> {result.created}
              </p>
              <p>
                <strong>Оновлено:</strong> {result.updated}
              </p>
              {result.errors && (
                <div style={{ marginTop: '10px', color: 'darkred' }}>
                  <p>
                    <strong>Помилки:</strong>
                  </p>
                  <ul>
                    {result.errors.map((err: string, i: number) => (
                      <li key={i}>{err}</li>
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
