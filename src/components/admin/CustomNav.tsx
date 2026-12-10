'use client'

import React from 'react'
import Link from 'next/link'

export const CustomNav = (props: any) => {
  const handleLogout = async () => {
    try {
      await fetch('/api/users/logout', {
        method: 'POST',
        credentials: 'include',
      })
      // Перенаправляємо на сторінку входу в адмінку
      window.location.href = '/admin/login'
    } catch (error) {
      console.error('Logout failed', error)
    }
  }

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
        marginTop: '20px',
        padding: '0 16px',
      }}
    >
      <Link
        href="/admin/import"
        style={{
          display: 'block',
          padding: '10px',
          background: '#3b82f6',
          color: 'white',
          borderRadius: '6px',
          textAlign: 'center',
          textDecoration: 'none',
          fontWeight: 'bold',
        }}
      >
        Імпорт / Експорт
      </Link>

      <button
        onClick={handleLogout}
        style={{
          display: 'block',
          width: '100%',
          padding: '10px',
          backgroundColor: 'transparent',
          color: '#ef4444',
          border: '1px solid #ef4444',
          borderRadius: '6px',
          textAlign: 'center',
          cursor: 'pointer',
          fontWeight: 'bold',
          fontSize: '14px',
        }}
      >
        Вийти з акаунту
      </button>
    </div>
  )
}
