import { NextResponse } from 'next/server'

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const query = searchParams.get('query') || ''

    if (query.length < 2) {
      return NextResponse.json({ settlements: [] })
    }

    const apiKey = process.env.NOVA_POSHTA_API_KEY
    if (!apiKey) {
      return NextResponse.json({ error: 'API key not configured' }, { status: 500 })
    }

    const response = await fetch('https://api.novaposhta.ua/v2.0/json/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        apiKey,
        modelName: 'AddressGeneral',
        calledMethod: 'searchSettlements',
        methodProperties: {
          CityName: query,
          Limit: '20',
          Page: '1',
        },
      }),
    })

    const data = await response.json()

    if (!data.success) {
      return NextResponse.json({ error: data.errors || 'Помилка API' }, { status: 400 })
    }

    const settlements = data.data[0]?.Addresses || []

    return NextResponse.json({ settlements })
  } catch (error) {
    console.error('Nova Poshta settlements error:', error)
    return NextResponse.json({ error: 'Помилка запиту' }, { status: 500 })
  }
}
