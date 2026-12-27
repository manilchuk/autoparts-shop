import styles from './TireFilter.module.css'

interface TireFilterProps {
  widths: number[]
  heights: number[]
  diameters: number[]
  seasons: string[]
  brands: { id: number; name: string }[]
  selected: {
    width?: string
    height?: string
    diameter?: string
    season?: string
    brand?: string
  }
  basePath: string
  hideSeason?: boolean
}

export function TireFilter({
  widths,
  heights,
  diameters,
  seasons,
  brands,
  selected,
  basePath,
  hideSeason = false,
}: TireFilterProps) {
  return (
    <form method="get" action={basePath} className={styles.filter}>
      <h3 className={styles.title}>Фільтри</h3>

      <div className={styles.grid}>
        <div className={styles.field}>
          <label>Ширина</label>
          <select name="width" defaultValue={selected.width || ''}>
            <option value="">Всі</option>
            {widths.map((w) => (
              <option key={w} value={w}>
                {w}
              </option>
            ))}
          </select>
        </div>

        <div className={styles.field}>
          <label>Висота (профіль)</label>
          <select name="height" defaultValue={selected.height || ''}>
            <option value="">Всі</option>
            {heights.map((h) => (
              <option key={h} value={h}>
                {h}
              </option>
            ))}
          </select>
        </div>

        <div className={styles.field}>
          <label>Діаметр</label>
          <select name="diameter" defaultValue={selected.diameter || ''}>
            <option value="">Всі</option>
            {diameters.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>

        <div className={styles.field}>
          <label>Виробник</label>
          <select name="brand" defaultValue={selected.brand || ''}>
            <option value="">Всі</option>
            {brands.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        </div>

        {!hideSeason && (
          <div className={styles.field}>
            <label>Сезон</label>
            <select name="season" defaultValue={selected.season || ''}>
              <option value="">Всі</option>
              {seasons.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      <div className={styles.actions}>
        <button type="submit" className={styles.applyBtn}>
          Підібрати
        </button>
        <a href={basePath} className={styles.resetBtn}>
          Скинути
        </a>
      </div>
    </form>
  )
}
