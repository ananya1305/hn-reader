import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'

function Jobs() {
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [sortBy, setSortBy] = useState('time')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768)
  const perPage = 25

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const res = await fetch('https://hacker-news.firebaseio.com/v0/jobstories.json')
        const ids = await res.json()
        const promises = ids.slice(0, 50).map(id =>
          fetch('https://hacker-news.firebaseio.com/v0/item/' + id + '.json').then(r => r.json())
        )
        const results = await Promise.all(promises)
        setJobs(results.filter(j => j && j.title))
      } catch(e) { console.error(e) }
      finally { setLoading(false) }
    }
    fetchJobs()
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

  const filtered = jobs.filter(j => j.title.toLowerCase().includes(search.toLowerCase()))
  const sorted = [...filtered].sort((a, b) => {
    if (sortBy === 'score') return (b.score || 0) - (a.score || 0)
    if (sortBy === 'author') return a.by?.localeCompare(b.by)
    return b.time - a.time
  })

  const totalPages = Math.ceil(sorted.length / perPage)
  const paginated = sorted.slice((page - 1) * perPage, page * perPage)

  return (
    <div style={styles.page}>

      <div style={styles.header}>
        <div style={styles.headerTop}>
          <span style={styles.logo}>HACKER NEWS</span>
          <div style={styles.nav}>
            <Link to="/" style={styles.navLink}>STORIES</Link>
            <span style={styles.navActive}>JOBS</span>
          </div>
        </div>

        <div style={styles.headerBody}>
          <div style={styles.eyebrow}>
            {loading ? 'LOADING...' : filtered.length + ' LISTINGS — ' + new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }).toUpperCase()}
          </div>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            style={{ ...styles.headline, fontSize: isMobile ? '32px' : 'clamp(36px, 5vw, 56px)' }}
          >
            Who's hiring<br />right now.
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

            <div style={{ ...styles.searchWrap, marginLeft: isMobile ? '0' : 'auto', width: isMobile ? '100%' : 'auto' }}>
              <span style={styles.searchIcon}>⌕</span>
              <input
                type="text"
                placeholder="filter jobs..."
                value={search}
                onChange={e => { setSearch(e.target.value); setPage(1) }}
                style={{ ...styles.searchInput, width: isMobile ? '100%' : '180px' }}
              />
              <AnimatePresence>
                {search && (
                  <motion.button
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    onClick={() => setSearch('')}
                    style={styles.clearBtn}
                  >✕</motion.button>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </div>
      </div>

      <div style={styles.body}>
        {loading ? (
          <div style={{ paddingTop: '32px' }}>
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} style={{ display: 'flex', gap: 16, padding: '14px 0', borderBottom: '1px solid #ece6de' }}>
                <div className="skeleton" style={{ width: 60, height: 12, minWidth: 60 }} />
                <div className="skeleton" style={{ flex: 1, height: 12 }} />
              </div>
            ))}
          </div>
        ) : sorted.length === 0 ? (
          <div style={styles.empty}>no jobs match "{search}"</div>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={sortBy + search + page}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
            >
              <div style={styles.jobGrid}>
                {paginated.map((job, i) => (
                  <motion.a
                    key={job.id}
                    href={hnLink(job)}
                    target="_blank"
                    rel="noreferrer"
                    style={styles.jobCard}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: Math.min(i * 0.04, 0.4), duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                    whileHover={{ y: -2, borderColor: '#c8a060', backgroundColor: '#f0ebe2' }}
                  >
                    <div style={styles.jobTitle}>{job.title}</div>
                    <div style={styles.jobMeta}>
                      <span>{job.by}</span>
                      <span style={styles.jobDot}>·</span>
                      <span>{timeAgo(job.time)}</span>
                      {job.score > 0 && (
                        <>
                          <span style={styles.jobDot}>·</span>
                          <span style={styles.jobScore}>▲ {job.score}</span>
                        </>
                      )}
                    </div>
                  </motion.a>
                ))}
              </div>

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
        <Link to="/" style={styles.footerLink}>VIEW STORIES →</Link>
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
  controls: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' },
  controlsLeft: { display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' },
  controlLabel: { fontFamily: 'Syne, sans-serif', fontSize: '13px', color: '#555', letterSpacing: '0.12em' },
  sortBtn: { background: 'transparent', border: 'none', borderBottom: '1px solid transparent', fontFamily: 'Syne, sans-serif', fontSize: '13px', letterSpacing: '0.12em', cursor: 'pointer', padding: '0 0 2px', transition: 'color 0.15s, border-color 0.15s' },
  searchWrap: { display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(255,255,255,0.05)', border: '1px solid #2a2a2a', borderRadius: '4px', padding: '7px 14px' },
  searchIcon: { fontSize: '14px', color: '#555' },
  searchInput: { background: 'transparent', border: 'none', outline: 'none', color: '#f7f3ec', fontSize: '13px', fontFamily: 'Space Grotesk, sans-serif', caretColor: '#c8a060' },
  clearBtn: { background: 'transparent', border: 'none', color: '#555', fontSize: '11px', cursor: 'pointer' },
  body: { flex: 1, padding: '32px 40px 40px', background: '#f7f3ec' },
  jobGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '12px' },
  jobCard: { padding: '20px', background: '#f7f3ec', border: '1px solid #e0d8cc', borderRadius: '6px', display: 'flex', flexDirection: 'column', gap: '10px', transition: 'border-color 0.2s, background-color 0.2s' },
  jobTitle: { fontFamily: 'Space Grotesk, sans-serif', fontSize: '15px', fontWeight: '500', color: '#2a2a1a', lineHeight: 1.45 },
  jobMeta: { display: 'flex', gap: '8px', alignItems: 'center', fontFamily: 'Syne, sans-serif', fontSize: '11px', color: '#b0a090', letterSpacing: '0.04em' },
  jobDot: { color: '#d0c8bc' },
  jobScore: { color: '#c8a060' },
  empty: { textAlign: 'center', padding: '60px 0', fontSize: '14px', color: '#b0a090', fontFamily: 'Syne, sans-serif', letterSpacing: '0.1em' },
  pagination: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '28px', marginTop: '48px', paddingTop: '28px', borderTop: '1px solid #e0d8cc' },
  pageBtn: { background: 'transparent', border: '1px solid #1a1a1a', borderRadius: '3px', padding: '10px 24px', fontFamily: 'Syne, sans-serif', fontSize: '11px', letterSpacing: '0.12em', cursor: 'pointer', transition: 'all 0.2s' },
  pageInfo: { fontFamily: 'Syne, sans-serif', fontSize: '12px', color: '#b0a090', letterSpacing: '0.1em' },
  footer: { background: '#111', padding: '18px 40px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #1e1e1e' },
  footerText: { fontFamily: 'Syne, sans-serif', fontSize: '11px', color: '#333', letterSpacing: '0.12em' },
  footerLink: { fontFamily: 'Syne, sans-serif', fontSize: '11px', color: '#c8a060', letterSpacing: '0.12em' },
}

export default Jobs
