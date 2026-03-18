import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { SkeletonMagazine, SkeletonFeedItem } from '../components/SkeletonCard'

function Stories() {
  const [stories, setStories] = useState([])
  const [loading, setLoading] = useState(true)
  const [sortBy, setSortBy] = useState('time')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [view, setView] = useState('magazine')
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768)
  const perPage = 20

  useEffect(() => {
    const fetch50 = async () => {
      try {
        const res = await fetch('https://hacker-news.firebaseio.com/v0/topstories.json')
        const ids = await res.json()
        const promises = ids.slice(0, 50).map(id =>
          fetch('https://hacker-news.firebaseio.com/v0/item/' + id + '.json').then(r => r.json())
        )
        const results = await Promise.all(promises)
        setStories(results.filter(s => s && s.title))
      } catch(e) { console.error(e) }
      finally { setLoading(false) }
    }
    fetch50()
  }, [])

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  const timeAgo = (t) => {
    const s = Math.floor(Date.now() / 1000 - t)
    if (s < 3600) return Math.floor(s / 60) + 'm ago'
    if (s < 86400) return Math.floor(s / 3600) + 'h ago'
    return Math.floor(s / 86400) + 'd ago'
  }

  const hnLink = (item) => item.url || 'https://news.ycombinator.com/item?id=' + item.id

  const filtered = stories.filter(s => s.title.toLowerCase().includes(search.toLowerCase()))
  const sorted = [...filtered].sort((a, b) => {
    if (sortBy === 'score') return b.score - a.score
    if (sortBy === 'author') return a.by?.localeCompare(b.by)
    return b.time - a.time
  })

  const featured = sorted[0]
  const second = sorted[1]
  const sidebar = sorted.slice(2, 5)
  const feed = sorted.slice(5)
  const totalPages = Math.ceil((view === 'magazine' ? feed.length : sorted.length) / perPage)
  const paginatedFeed = view === 'magazine'
    ? feed.slice((page - 1) * perPage, page * perPage)
    : sorted.slice((page - 1) * perPage, page * perPage)

  const activeView = isMobile ? 'list' : view

  return (
    <div style={styles.page}>

      <div style={styles.header}>
        <div style={styles.headerTop}>
          <span style={styles.logo}>HACKER NEWS</span>
          <div style={styles.nav}>
            <span style={styles.navActive}>STORIES</span>
            <Link to="/jobs" style={styles.navLink}>JOBS</Link>
          </div>
        </div>

        <div style={styles.headerBody}>
          <div style={styles.eyebrow}>
            {loading ? 'LOADING...' : filtered.length + ' STORIES — ' + new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }).toUpperCase()}
          </div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            style={{ ...styles.headline, fontSize: isMobile ? '32px' : 'clamp(36px, 5vw, 56px)' }}
          >
            What the internet<br />is talking about.
          </motion.h1>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            style={{ ...styles.controls, flexDirection: isMobile ? 'column' : 'row', alignItems: isMobile ? 'flex-start' : 'center' }}
          >
            <div style={styles.controlsLeft}>
              <span style={styles.controlLabel}>sort:</span>
              {['time', 'score', 'author'].map(opt => (
                <motion.button
                  key={opt}
                  onClick={() => setSortBy(opt)}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  style={{ ...styles.sortBtn, color: sortBy === opt ? '#c8a060' : '#555', borderBottomColor: sortBy === opt ? '#c8a060' : 'transparent' }}
                >
                  {opt.toUpperCase()}
                </motion.button>
              ))}
            </div>

            {!isMobile && (
              <div style={styles.controlsRight}>
                <div style={styles.searchWrap}>
                  <span style={styles.searchIcon}>⌕</span>
                  <input
                    type="text"
                    placeholder="filter stories..."
                    value={search}
                    onChange={e => { setSearch(e.target.value); setPage(1) }}
                    style={styles.searchInput}
                  />
                  <AnimatePresence>
                    {search && (
                      <motion.button
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        onClick={() => setSearch('')}
                        style={styles.clearBtn}
                      >
                        ✕
                      </motion.button>
                    )}
                  </AnimatePresence>
                </div>
                <div style={styles.viewRow}>
                  <span style={styles.controlLabel}>view:</span>
                  {['magazine', 'list', 'card'].map(v => (
                    <motion.button
                      key={v}
                      onClick={() => { setView(v); setPage(1) }}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      style={{ ...styles.sortBtn, color: view === v ? '#c8a060' : '#555', borderBottomColor: view === v ? '#c8a060' : 'transparent' }}
                    >
                      {v.toUpperCase()}
                    </motion.button>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        </div>
      </div>

      <div style={styles.body}>
        {loading ? (
          <>
            <SkeletonMagazine />
            <div style={{ borderTop: '1px solid #e0d8cc', paddingTop: 12 }}>
              {Array.from({ length: 6 }).map((_, i) => <SkeletonFeedItem key={i} />)}
            </div>
          </>
        ) : sorted.length === 0 ? (
          <div style={styles.empty}>no stories match "{search}"</div>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={activeView + sortBy + search + page}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
            >
              {activeView === 'magazine' && featured && (
                <>
                  <div style={styles.magazineGrid}>
                    <div style={styles.featuredCol}>
                      <div style={styles.sectionLabel}>FEATURED</div>
                      <motion.a
                        href={hnLink(featured)}
                        target="_blank"
                        rel="noreferrer"
                        style={styles.featuredTitle}
                        whileHover={{ color: '#c8a060' }}
                        transition={{ duration: 0.15 }}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                      >
                        {featured.title}
                      </motion.a>
                      <div style={styles.featuredMeta}>{featured.by} · ▲ {featured.score} · {timeAgo(featured.time)}</div>

                      {second && (
                        <div style={styles.secondStory}>
                          <div style={styles.sectionLabel}>#2</div>
                          <motion.a
                            href={hnLink(second)}
                            target="_blank"
                            rel="noreferrer"
                            style={styles.secondTitle}
                            whileHover={{ color: '#c8a060' }}
                            transition={{ duration: 0.15 }}
                          >
                            {second.title}
                          </motion.a>
                          <div style={styles.feedMeta}>{second.by} · ▲ {second.score} · {timeAgo(second.time)}</div>
                        </div>
                      )}
                    </div>

                    <div style={styles.sidebarCol}>
                      {sidebar.map((story, i) => (
                        <motion.div
                          key={story.id}
                          style={styles.sideItem}
                          initial={{ opacity: 0, x: 10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: i * 0.08, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                        >
                          <div style={styles.sectionLabel}>#{i + 3}</div>
                          <motion.a
                            href={hnLink(story)}
                            target="_blank"
                            rel="noreferrer"
                            style={styles.sideTitle}
                            whileHover={{ color: '#c8a060' }}
                            transition={{ duration: 0.15 }}
                          >
                            {story.title}
                          </motion.a>
                          <div style={styles.feedMeta}>{story.by} · ▲ {story.score}</div>
                        </motion.div>
                      ))}
                    </div>
                  </div>

                  {paginatedFeed.length > 0 && (
                    <div style={styles.feedSection}>
                      <div style={styles.feedHeader}>MORE STORIES</div>
                      {paginatedFeed.map((story, i) => (
                        <motion.div
                          key={story.id}
                          style={styles.feedRow}
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: Math.min(i * 0.03, 0.4), duration: 0.35 }}
                          whileHover={{ backgroundColor: '#f0ebe2', paddingLeft: '6px' }}
                        >
                          <span style={styles.feedScore}>▲ {story.score}</span>
                          <motion.a
                            href={hnLink(story)}
                            target="_blank"
                            rel="noreferrer"
                            style={styles.feedTitle}
                            whileHover={{ color: '#c8a060' }}
                            transition={{ duration: 0.15 }}
                          >
                            {story.title}
                          </motion.a>
                          <span style={styles.feedTime}>{timeAgo(story.time)}</span>
                        </motion.div>
                      ))}
                    </div>
                  )}
                </>
              )}

              {activeView === 'list' && (
                <div style={styles.feedSection}>
                  <div style={styles.feedHeader}>{filtered.length} STORIES</div>
                  {paginatedFeed.map((story, i) => (
                    <motion.div
                      key={story.id}
                      style={styles.feedRow}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: Math.min(i * 0.03, 0.4), duration: 0.35 }}
                      whileHover={{ backgroundColor: '#f0ebe2', paddingLeft: '6px' }}
                    >
                      <span style={styles.feedScore}>▲ {story.score}</span>
                      <motion.a
                        href={hnLink(story)}
                        target="_blank"
                        rel="noreferrer"
                        style={styles.feedTitle}
                        whileHover={{ color: '#c8a060' }}
                        transition={{ duration: 0.15 }}
                      >
                        {story.title}
                      </motion.a>
                      <span style={styles.feedTime}>{timeAgo(story.time)}</span>
                    </motion.div>
                  ))}
                </div>
              )}

              {activeView === 'card' && (
                <div style={styles.cardGrid}>
                  {paginatedFeed.map((story, i) => (
                    <motion.a
                      key={story.id}
                      href={hnLink(story)}
                      target="_blank"
                      rel="noreferrer"
                      style={styles.card}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: Math.min(i * 0.04, 0.5), duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                      whileHover={{ y: -3, borderColor: '#c8a060', backgroundColor: '#f0ebe2' }}
                    >
                      <div style={styles.cardScore}>▲ {story.score}</div>
                      <div style={styles.cardTitle}>{story.title}</div>
                      <div style={styles.cardMeta}>{story.by} · {timeAgo(story.time)}</div>
                    </motion.a>
                  ))}
                </div>
              )}

              {totalPages > 1 && (
                <div style={styles.pagination}>
                  <motion.button
                    whileHover={{ scale: 1.04, backgroundColor: '#1a1a1a', color: '#f7f3ec' }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => { setPage(p => Math.max(p - 1, 1)); window.scrollTo(0, 0) }}
                    disabled={page === 1}
                    style={{ ...styles.pageBtn, opacity: page === 1 ? 0.3 : 1 }}
                  >← PREV</motion.button>
                  <span style={styles.pageInfo}>{page} / {totalPages}</span>
                  <motion.button
                    whileHover={{ scale: 1.04, backgroundColor: '#1a1a1a', color: '#f7f3ec' }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => { setPage(p => Math.min(p + 1, totalPages)); window.scrollTo(0, 0) }}
                    disabled={page === totalPages}
                    style={{ ...styles.pageBtn, opacity: page === totalPages ? 0.3 : 1 }}
                  >NEXT →</motion.button>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        )}
      </div>

      <div style={styles.footer}>
        <span style={styles.footerText}>HN READER · BUILT WITH REACT + FRAMER MOTION</span>
        <Link to="/jobs" style={styles.footerLink}>VIEW JOBS →</Link>
      </div>
    </div>
  )
}

const styles = {
  page: { minHeight: '100vh', display: 'flex', flexDirection: 'column' },
  header: { background: '#111', borderBottom: '2px solid #c8a060' },
  headerTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 40px', borderBottom: '1px solid #1e1e1e' },
  logo: { fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: '15px', color: '#f7f3ec', letterSpacing: '0.18em' },
  nav: { display: 'flex', gap: '28px', alignItems: 'center' },
  navActive: { fontFamily: 'Syne, sans-serif', fontSize: '12px', color: '#c8a060', letterSpacing: '0.12em', borderBottom: '1px solid #c8a060', paddingBottom: '2px' },
  navLink: { fontFamily: 'Syne, sans-serif', fontSize: '12px', color: '#555', letterSpacing: '0.12em', transition: 'color 0.2s' },
  headerBody: { padding: '36px 40px 30px' },
  eyebrow: { fontFamily: 'Syne, sans-serif', fontSize: '11px', color: '#c8a060', letterSpacing: '0.14em', marginBottom: '16px' },
  headline: { fontFamily: 'Instrument Serif, serif', fontStyle: 'italic', color: '#f7f3ec', lineHeight: 1.05, letterSpacing: '-0.02em', marginBottom: '24px' },
  controls: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' },
  controlsLeft: { display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' },
  controlsRight: { display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '10px' },
  viewRow: { display: 'flex', alignItems: 'center', gap: '16px' },
  controlLabel: { fontFamily: 'Syne, sans-serif', fontSize: '13px', color: '#555', letterSpacing: '0.12em' },
  sortBtn: { background: 'transparent', border: 'none', borderBottom: '1px solid transparent', fontFamily: 'Syne, sans-serif', fontSize: '13px', letterSpacing: '0.12em', cursor: 'pointer', padding: '0 0 2px', transition: 'color 0.15s, border-color 0.15s' },
  searchWrap: { display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(255,255,255,0.05)', border: '1px solid #2a2a2a', borderRadius: '4px', padding: '7px 14px' },
  searchIcon: { fontSize: '14px', color: '#555' },
  searchInput: { background: 'transparent', border: 'none', outline: 'none', color: '#f7f3ec', fontSize: '13px', fontFamily: 'Space Grotesk, sans-serif', width: '200px', caretColor: '#c8a060' },
  clearBtn: { background: 'transparent', border: 'none', color: '#555', fontSize: '11px', cursor: 'pointer' },
  body: { flex: 1, padding: '0 40px 40px', background: '#f7f3ec' },
  magazineGrid: { display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: '32px', padding: '32px 0', borderBottom: '1px solid #e0d8cc' },
  featuredCol: { borderRight: '1px solid #e0d8cc', paddingRight: '32px' },
  sectionLabel: { fontFamily: 'Syne, sans-serif', fontSize: '11px', fontWeight: '700', color: '#c8a060', letterSpacing: '0.14em', marginBottom: '12px' },
  featuredTitle: { display: 'block', fontFamily: 'Instrument Serif, serif', fontStyle: 'italic', fontSize: 'clamp(26px, 3vw, 36px)', color: '#1a1a1a', lineHeight: 1.25, marginBottom: '14px', transition: 'color 0.15s' },
  featuredMeta: { fontFamily: 'Syne, sans-serif', fontSize: '11px', color: '#b0a090', letterSpacing: '0.06em' },
  secondStory: { marginTop: '24px', paddingTop: '24px', borderTop: '1px solid #e0d8cc' },
  secondTitle: { display: 'block', fontFamily: 'Instrument Serif, serif', fontStyle: 'italic', fontSize: '22px', color: '#1a1a1a', lineHeight: 1.35, marginBottom: '10px', transition: 'color 0.15s' },
  sidebarCol: { display: 'flex', flexDirection: 'column' },
  sideItem: { borderBottom: '1px solid #e0d8cc', paddingBottom: '18px', marginBottom: '18px' },
  sideTitle: { display: 'block', fontFamily: 'Space Grotesk, sans-serif', fontSize: '16px', fontWeight: '500', color: '#2a2a1a', lineHeight: 1.45, marginBottom: '8px', transition: 'color 0.15s' },
  feedMeta: { fontFamily: 'Syne, sans-serif', fontSize: '11px', color: '#b0a090', letterSpacing: '0.05em' },
  feedSection: { paddingTop: '24px' },
  feedHeader: { fontFamily: 'Syne, sans-serif', fontSize: '11px', fontWeight: '700', color: '#b0a090', letterSpacing: '0.16em', marginBottom: '8px' },
  feedRow: { display: 'flex', gap: '16px', alignItems: 'baseline', padding: '12px 0', borderBottom: '1px solid #ece6de', transition: 'background-color 0.15s, padding-left 0.15s', borderRadius: '2px' },
  feedScore: { fontFamily: 'Syne, sans-serif', fontSize: '11px', color: '#c8a060', minWidth: '40px', letterSpacing: '0.04em' },
  feedTitle: { fontFamily: 'Space Grotesk, sans-serif', fontSize: '15px', color: '#3a3020', flex: 1, lineHeight: 1.45, transition: 'color 0.15s' },
  feedTime: { fontFamily: 'Syne, sans-serif', fontSize: '11px', color: '#c8c0b0', letterSpacing: '0.04em', whiteSpace: 'nowrap' },
  cardGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px', paddingTop: '28px' },
  card: { padding: '20px', background: '#f7f3ec', border: '1px solid #e0d8cc', borderRadius: '6px', display: 'flex', flexDirection: 'column', gap: '10px', transition: 'border-color 0.2s, background-color 0.2s' },
  cardScore: { fontFamily: 'Syne, sans-serif', fontSize: '11px', color: '#c8a060', letterSpacing: '0.06em' },
  cardTitle: { fontFamily: 'Space Grotesk, sans-serif', fontSize: '15px', fontWeight: '500', color: '#2a2a1a', lineHeight: 1.45 },
  cardMeta: { fontFamily: 'Syne, sans-serif', fontSize: '11px', color: '#b0a090', letterSpacing: '0.04em', marginTop: 'auto' },
  empty: { textAlign: 'center', padding: '60px 0', fontSize: '14px', color: '#b0a090', fontFamily: 'Syne, sans-serif', letterSpacing: '0.1em' },
  pagination: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '28px', marginTop: '48px', paddingTop: '28px', borderTop: '1px solid #e0d8cc' },
  pageBtn: { background: 'transparent', border: '1px solid #1a1a1a', borderRadius: '3px', padding: '10px 24px', fontFamily: 'Syne, sans-serif', fontSize: '11px', letterSpacing: '0.12em', cursor: 'pointer', transition: 'all 0.2s' },
  pageInfo: { fontFamily: 'Syne, sans-serif', fontSize: '12px', color: '#b0a090', letterSpacing: '0.1em' },
  footer: { background: '#111', padding: '18px 40px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #1e1e1e' },
  footerText: { fontFamily: 'Syne, sans-serif', fontSize: '11px', color: '#333', letterSpacing: '0.12em' },
  footerLink: { fontFamily: 'Syne, sans-serif', fontSize: '11px', color: '#c8a060', letterSpacing: '0.12em' },
}

export default Stories
