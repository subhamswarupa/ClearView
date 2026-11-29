import { AlertTriangle, ArrowRight, ExternalLink, Link2, Newspaper, RefreshCw, Rss, ShieldCheck } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../api.js'
import { dateTime, inr } from '../format.js'
import { useT } from '../i18n.jsx'
import { Badge, DemoFlag, Drawer, Empty, Spinner, errorText } from '../components/ui.jsx'

const SOURCE_DOT = { connected: 'ok', degraded: 'watch', unavailable: 'risk', unknown: 'off' }
const STATUS_TONE = { relevant: 'risk', potentially_relevant: 'watch', general_industry: 'outline' }

export default function News() {
  const { t, lang } = useT()
  const nav = useNavigate()
  const [data, setData] = useState(null)
  const [err, setErr] = useState(null)
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState('')
  const [detail, setDetail] = useState(null)
  const [goods, setGoods] = useState(null)
  const [demo, setDemo] = useState(null)

  const load = useCallback(async () => {
    try {
      setData(await api('/news/latest'))
      setErr(null)
    } catch (e) {
      setErr(e)
    }
  }, [])

  useEffect(() => { load() }, [load])
  // The five cards follow the collector: a newly relevant article appears here
  // without the owner reloading the page.
  useEffect(() => {
    const timer = setInterval(load, 60000)
    return () => clearInterval(timer)
  }, [load])
  useEffect(() => {
    api('/news/commodities').then(setGoods).catch(() => setGoods(null))
    api('/feed').then(setDemo).catch(() => setDemo(null))
  }, [])

  const refresh = async () => {
    setBusy(true)
    setNote('')
    try {
      const res = await api('/news/refresh', { method: 'POST', body: {} })
      const added = (res.results || []).reduce((n, r) => n + (r.new || 0), 0)
      setNote(t('news_refreshed', { n: added }))
      await load()
    } catch (e) {
      setNote(errorText(t, e))
    } finally {
      setBusy(false)
    }
  }

  const open = async (item) => {
    setDetail({ loading: true, item })
    try {
      setDetail(await api(`/news/${item.id}`))
    } catch (e) {
      setDetail({ loading: false, item, error: errorText(t, e) })
    }
  }

  if (!data && !err) return <Spinner />
  const feed = data?.feed
  const stale = feed?.stale
  const items = data?.items || []
  const seen = data?.considered || {}

  return (
    <div className="stack" style={{ gap: 20 }}>
      <div className="page-head">
        <div>
          <h1 className="h1">{t('news_latest')}</h1>
          <p className="lede mt-1" style={{ marginBottom: 0 }}>{t('news_sub')}</p>
        </div>
        <div className="row" style={{ gap: 10 }}>
          <button className="btn sm" onClick={refresh} disabled={busy}>
            <RefreshCw size={14} /> {busy ? t('news_refreshing') : t('news_refresh')}
          </button>
        </div>
      </div>

      {note && <div className="small muted">{note}</div>}
      {stale && (
        <div className="card card-pad row" style={{ gap: 10 }}>
          <AlertTriangle size={16} color="var(--amber-700)" />
          <span className="small">{t('news_stale')}</span>
        </div>
      )}
      {err && (
        <div className="card card-pad">
          <div className="h3">{t('news_error_title')}</div>
          <div className="small muted">{errorText(t, err)}</div>
        </div>
      )}

      <div className="grid-main">
        <div className="stack">
          <section className="card">
            <div className="card-h">
              <div className="h3 row"><Newspaper size={16} /> {t('news_live')}</div>
              <div className="row" style={{ gap: 10 }}>
                <span className="small muted">{t('news_showing_n', { n: items.length, max: data?.max ?? 5 })}</span>
                <span className="tiny muted">
                  {feed?.last_success_at
                    ? t('news_last_update', { time: dateTime(feed.last_success_at, lang) })
                    : t('news_never')}
                </span>
              </div>
            </div>
            <div className="card-pad small muted" style={{ paddingTop: 0, paddingBottom: 6 }}>
              {windowText(t, data)}
            </div>
            {items.length === 0 ? (
              <Empty>
                <div className="h3">{t('news_empty_relevant_title')}</div>
                <div className="small muted mt-1">{t('news_empty_relevant_sub')}</div>
              </Empty>
            ) : (
              <ul className="list">
                {items.map((it) => <ArticleCard key={it.id} it={it} onOpen={() => open(it)} />)}
              </ul>
            )}
            <div className="card-pad tiny muted" style={{ borderTop: '1px solid var(--line)' }}>
              {t('news_filter_note', {
                articles: seen.collected ?? 0,
                irrelevant: seen.not_business_relevant ?? 0,
                no_date: seen.no_publication_time ?? 0,
                dupes: seen.duplicate_reports_merged ?? 0,
              })}
            </div>
          </section>

          <section className="card">
            <div className="card-h">
              <div className="h3 row"><Rss size={16} /> {t('news_demo_title')} <DemoFlag /></div>
            </div>
            <div className="card-pad small muted" style={{ paddingTop: 0 }}>{t('news_demo_sub')}</div>
            {(demo?.items || []).length === 0 ? <Empty>{t('news_feed_none')}</Empty> : (
              <ul className="list compact">
                {demo.items.slice(0, 5).map((n) => (
                  <li key={n.event_id}>
                    <div className="row-top between">
                      <b className="small">{(lang === 'hi' && n.title_hi) || n.title}</b>
                      <Badge tone="outline">{n.event_type}</Badge>
                    </div>
                    <div className="tiny muted mt-1">{t('news_demo_item')}</div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <div className="stack">
          <section className="card">
            <div className="card-h"><div className="h3">{t('news_sources')}</div></div>
            <ul className="list compact">
              {(data?.sources || []).map((s) => (
                <li key={s.id}>
                  <div className="row between">
                    <div className="small">
                      <span className={`dot ${SOURCE_DOT[s.status] || 'off'}`} /> {s.label}
                      {s.official && <span className="tiny muted"> · {t('news_source_official')}</span>}
                    </div>
                    <Badge tone={s.status === 'connected' ? 'ok' : s.status === 'degraded' ? 'watch' : s.status === 'unavailable' ? 'risk' : 'outline'}>
                      {t(`ns_${s.status}`)}
                    </Badge>
                  </div>
                  <div className="tiny muted mt-1">
                    {s.last_success_at
                      ? t('news_last_ok', { time: dateTime(s.last_success_at, lang) })
                      : t('news_never')}
                    {' · '}{t('news_collected_n', { n: s.articles_collected })}
                    {' · '}{t('news_dupes', { n: s.duplicates_skipped })}
                  </div>
                  {s.last_error && <div className="tiny" style={{ color: 'var(--coral-700)' }}>{t('news_error', { error: s.last_error })}</div>}
                </li>
              ))}
            </ul>
            <div className="card-pad tiny muted" style={{ borderTop: '1px solid var(--line)' }}>
              {t('news_poll_note')}
            </div>
          </section>

          <section className="card">
            <div className="card-h">
              <div className="h3">{t('news_commodities')}</div>
              <Badge tone="outline">{t('news_monthly')}</Badge>
            </div>
            <div className="card-pad small muted" style={{ paddingTop: 0 }}>{t('news_commodities_sub')}</div>
            {(goods?.series || []).length === 0 ? <Empty>{t('news_no_prices')}</Empty> : (
              <ul className="list compact">
                {goods.series.map((s) => (
                  <li key={s.code}>
                    <div className="row between">
                      <div className="small"><b>{s.name}</b></div>
                      <div className="small num">{s.latest_value} <span className="muted">{s.unit}</span></div>
                    </div>
                    <div className="tiny muted mt-1">
                      {t('news_period', { period: s.latest_period })}
                      {s.change_pct !== null && s.change_pct !== undefined && ` · ${t('news_change', { pct: s.change_pct, period: s.previous_period })}`}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>

      {detail && (
        <Drawer title={t('news_detail')} onClose={() => setDetail(null)} icon={<Newspaper size={18} />}>
          {detail.loading ? <Spinner /> : detail.error ? <div className="small muted">{detail.error}</div> : (
            <ArticleDetail data={detail} onOpenImpact={(id) => nav(`/impact/${id}`)} />
          )}
        </Drawer>
      )}
    </div>
  )
}

function windowText(t, data) {
  const hours = data?.window_hours ?? 24
  if (hours > 48) return t('news_window_7d')
  if (hours > 24) return t('news_window_48')
  return t('news_window_24')
}

function whyText(t, why) {
  if (!why) return ''
  if (why.code === 'supplier') {
    return t('news_why_supplier', {
      supplier: why.supplier || '—', place: why.place || '—', materials: why.materials_text || '—',
    })
  }
  if (why.code === 'material') return t('news_why_material', { materials: why.materials_text || '—' })
  if (why.code === 'location') return t('news_why_location', { place: why.place || '—' })
  if (why.code === 'business') return t('news_why_business')
  return t('news_why_sector', { sector: why.sector || '—' })
}

function ArticleCard({ it, onOpen }) {
  const { t, lang } = useT()
  return (
    <li className="clickable" onClick={onOpen}>
      <div className="row-top between" style={{ gap: 12 }}>
        <b className="small" style={{ lineHeight: 1.35 }}>{it.title}</b>
        <Badge tone={STATUS_TONE[it.status] || 'outline'}>{t(`news_status_${it.status}`)}</Badge>
      </div>
      <div className="row wrap tiny muted mt-1" style={{ gap: 8 }}>
        <span className="row" style={{ gap: 4 }}>
          {it.source.official ? <ShieldCheck size={12} /> : <Rss size={12} />}
          {it.source.name}
        </span>
        <span>{it.published_at ? dateTime(it.published_at, lang) : t('news_published_unknown')}</span>
        <Badge tone="outline">{it.category_label}</Badge>
      </div>
      <div className="small mt-1">
        <span className="tiny muted">{t('news_why_label')}: </span>{whyText(t, it.why)}
      </div>
      <div className="mt-1">
        <a href={it.url} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()} className="tiny row" style={{ gap: 3 }}>
          <ExternalLink size={12} /> {t('news_open_article')}
        </a>
      </div>
    </li>
  )
}

function ArticleDetail({ data, onOpenImpact }) {
  const { t, lang } = useT()
  const a = data.article
  const rel = a.relevance || {}
  const imp = data.impact
  return (
    <div className="stack">
      <div>
        <div className="h2" style={{ fontSize: 19, lineHeight: 1.35 }}>{a.title}</div>
        <div className="row wrap tiny muted mt-1" style={{ gap: 8 }}>
          <span>{a.source.name}{a.source.official ? ` · ${t('news_source_official')}` : ''}</span>
          <span>{a.category_label}</span>
          {a.published_at
            ? <span>{t('news_published')} {dateTime(a.published_at, lang)}</span>
            : <span>{t('news_published_unknown')}</span>}
          <span>{t('news_collected')} {dateTime(a.first_seen_at, lang)}</span>
        </div>
        {a.summary && <p className="small mt-2">{a.summary}</p>}
        <a className="btn sm secondary mt-2" href={a.url} target="_blank" rel="noopener noreferrer">
          <ExternalLink size={14} /> {t('news_open_article')}
        </a>
      </div>

      <div className="card card-pad">
        <div className="eyebrow">{t('news_relevance')}</div>
        <div className="row between mt-1">
          <b>{rel.status === 'affects' ? t('news_linked') : rel.status === 'notice' ? t('news_intel') : t('news_general')}</b>
          <Badge tone={rel.status === 'affects' ? 'risk' : rel.status === 'notice' ? 'watch' : 'outline'}>
            {t(`nr_${rel.status}`)}
          </Badge>
        </div>
        {rel.status === 'no_link' && <div className="small muted mt-1">{t('news_no_link')}</div>}
        {(rel.reasons || []).length > 0 && (
          <ul className="small mt-2" style={{ margin: 0, paddingLeft: 16 }}>
            {rel.reasons.map((r, i) => <li key={i}>{reasonText(t, r)}</li>)}
          </ul>
        )}
        {(rel.materials_named || []).length > 0 && (
          <div className="tiny muted mt-2">{t('news_materials')}: {rel.materials_named.join(', ')}</div>
        )}
        {(rel.suppliers_named || []).length > 0 && (
          <div className="tiny muted mt-1">
            {t('news_suppliers')}: {rel.suppliers_named.map((s) => `${s.name} (${s.city || s.state || ''})`).join(', ')}
          </div>
        )}
      </div>

      {imp ? (
        <div className="card card-pad">
          <div className="eyebrow">{t('news_impact')}</div>
          <div className="h3 mt-1">{imp.material_name}</div>
          <div className="stack-sm small mt-2">
            <div className="row between"><span className="muted">{t('cover_now')}</span><b className="num">{imp.stock_cover_days === null ? t('no_use') : `${imp.stock_cover_days} ${t('days_short')}`}</b></div>
            {imp.baseline_cover_days !== null && <div className="tiny muted">{t('without_event', { d: imp.baseline_cover_days })}</div>}
            <div className="row between"><span className="muted">{t('stops')}</span><b className="num">{imp.shortfall_days} {t('days_short')}</b></div>
            <div className="row between"><span className="muted">{t('orders_risk')}</span><b className="num">{inr(imp.order_value_exposed, lang)}</b></div>
          </div>
          <div className="tiny mt-2" style={{ color: 'var(--muted)' }}>
            {t('news_assumption', { note: imp.assumption?.note || imp.assumption?.basis || '' })}
          </div>
          {(imp.options || []).length > 0 && (
            <ol className="small mt-2" style={{ margin: 0, paddingLeft: 18 }}>
              {imp.options.slice(0, 3).map((o) => (
                <li key={o.key}>
                  {t(`opt_${o.type}`)}{o.key === imp.recommended?.key ? ` · ${t('recommended')}` : ''}
                  <div className="tiny muted">{o.total_cost ? `${t('opt_total')} ${inr(o.total_cost, lang)}` : ''}{o.suppliers?.length ? ` · ${o.suppliers.join(', ')}` : ''}</div>
                </li>
              ))}
            </ol>
          )}
          <button className="btn sm mt-2" onClick={() => onOpenImpact(imp.id)}>
            {t('news_open_impact')} <ArrowRight size={14} />
          </button>
        </div>
      ) : rel.status === 'affects' ? (
        <div className="card card-pad small muted">{t('news_no_delay_basis')}</div>
      ) : null}
    </div>
  )
}

function reasonText(t, r) {
  if (r.code === 'supplier_in_area') return t('news_reason_supplier', { name: r.name, place: r.place })
  if (r.code === 'your_location') return t('news_reason_your_place')
  if (r.code === 'material_in_article') return t('news_reason_material', { materials: (r.materials || []).join(', ') })
  if (r.code === 'uses_material') return t('news_reason_uses', { material: r.value })
  if (r.code === 'your_sector') return t('news_reason_sector', { sector: r.value })
  return r.code
}
