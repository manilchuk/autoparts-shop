'use client'

import { useState } from 'react'
import * as XLSX from 'xlsx'

const CHUNK_SIZE = 500 // кількість рядків у кожній частині

export function ImportForm() {
  const [isLoading, setIsLoading] = useState(false)
  const [isExporting, setIsExporting] = useState(false)
  const [result, setResult] = useState<any>(null)
  const [progress, setProgress] = useState<{
    current: number
    total: number
    created: number
    updated: number
    errors: string[]
  } | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const fileInput = e.currentTarget.querySelector('input[type="file"]') as HTMLInputElement
    const file = fileInput?.files?.[0]

    if (!file) return

    setIsLoading(true)
    setResult(null)
    setProgress({ current: 0, total: 0, created: 0, updated: 0, errors: [] })

    try {
      // Читаємо файл у браузері
      const arrayBuffer = await file.arrayBuffer()
      const workbook = XLSX.read(arrayBuffer, { type: 'array' })
      const sheetName = workbook.SheetNames[0]
      const worksheet = workbook.Sheets[sheetName]

      // Отримуємо всі рядки (з заголовками)
      const allRows = XLSX.utils.sheet_to_json(worksheet) as any[]

      if (allRows.length === 0) {
        setResult({ error: 'Файл порожній' })
        setIsLoading(false)
        return
      }

      // Розбиваємо на частини
      const chunks: any[][] = []
      for (let i = 0; i < allRows.length; i += CHUNK_SIZE) {
        chunks.push(allRows.slice(i, i + CHUNK_SIZE))
      }

      setProgress({
        current: 0,
        total: chunks.length,
        created: 0,
        updated: 0,
        errors: [],
      })

      let totalCreated = 0
      let totalUpdated = 0
      const allErrors: string[] = []

      // Відправляємо кожну частину окремо
      for (let i = 0; i < chunks.length; i++) {
        const chunk = chunks[i]

        // Формуємо новий Excel-файл з частиною
        const newWorksheet = XLSX.utils.json_to_sheet(chunk)
        const newWorkbook = XLSX.utils.book_new()
        XLSX.utils.book_append_sheet(newWorkbook, newWorksheet, sheetName)
        const chunkBuffer = XLSX.write(newWorkbook, { type: 'array', bookType: 'xlsx' })
        const chunkBlob = new Blob([chunkBuffer], {
          type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        })
        const chunkFile = new File([chunkBlob], `chunk-${i + 1}.xlsx`, {
          type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        })

        // Відправляємо на сервер
        const formData = new FormData()
        formData.append('file', chunkFile)

        try {
          const res = await fetch('/api/import', {
            method: 'POST',
            body: formData,
          })
          const data = await res.json()

          if (data.created) totalCreated += data.created
          if (data.updated) totalUpdated += data.updated
          if (data.errors) allErrors.push(...data.errors)

          setProgress({
            current: i + 1,
            total: chunks.length,
            created: totalCreated,
            updated: totalUpdated,
            errors: allErrors,
          })
        } catch (err: any) {
          allErrors.push(`Частина ${i + 1}: ${err.message}`)
        }
      }

      setResult({
        success: true,
        created: totalCreated,
        updated: totalUpdated,
        errors: allErrors.length > 0 ? allErrors : null,
      })
    } catch (err: any) {
      setResult({ error: `Помилка читання файлу: ${err.message}` })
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
          disabled={isLoading}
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

      {progress && (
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
          <p style={{ margin: '0 0 8px 0', fontWeight: 'bold' }}>
            Оброблено частин: {progress.current} з {progress.total}
          </p>
          <div
            style={{
              width: '100%',
              height: '8px',
              background: '#444',
              borderRadius: '4px',
              overflow: 'hidden',
              marginBottom: '12px',
            }}
          >
            <div
              style={{
                width: `${progress.total > 0 ? (progress.current / progress.total) * 100 : 0}%`,
                height: '100%',
                background: '#22c55e',
                transition: 'width 0.3s',
              }}
            />
          </div>
          <p style={{ margin: '0 0 4px 0', color: '#22c55e' }}>Створено: {progress.created}</p>
          <p style={{ margin: '0 0 4px 0', color: '#3b82f6' }}>Оновлено: {progress.updated}</p>
          {progress.errors.length > 0 && (
            <div style={{ marginTop: '8px', color: '#ef4444' }}>
              <p style={{ margin: '0 0 4px 0', fontWeight: 'bold' }}>
                Помилки ({progress.errors.length}):
              </p>
              <ul style={{ margin: 0, paddingLeft: '20px', maxHeight: '150px', overflowY: 'auto' }}>
                {progress.errors.slice(0, 20).map((err, i) => (
                  <li key={i} style={{ marginBottom: '4px', fontSize: '12px' }}>
                    {err}
                  </li>
                ))}
              </ul>
              {progress.errors.length > 20 && (
                <p style={{ margin: '4px 0 0 0', fontSize: '12px' }}>
                  ...та ще {progress.errors.length - 20}
                </p>
              )}
            </div>
          )}
        </div>
      )}

      {result && !progress && (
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
    </div>
  )
}
