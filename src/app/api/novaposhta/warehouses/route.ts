import { NextResponse } from 'next/server'

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const cityRef = searchParams.get('cityRef') || ''

    if (!cityRef) {
      return NextResponse.json({ warehouses: [] })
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
        calledMethod: 'getWarehouses',
        methodProperties: {
          CityRef: cityRef,
          Limit: '50',
          Page: '1',
          Language: 'UA',
        },
      }),
    })

    const data = await response.json()

    if (!data.success) {
      return NextResponse.json({ error: data.errors || 'Помилка API' }, { status: 400 })
    }

    return NextResponse.json({ warehouses: data.data || [] })
  } catch (error) {
    console.error('Nova Poshta warehouses error:', error)
    return NextResponse.json({ error: 'Помилка запиту' }, { status: 500 })
  }
}
