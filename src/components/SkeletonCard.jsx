function SkeletonMagazine() {
  return (
    <div style={styles.wrap}>
      <div style={styles.featured}>
        <div className="skeleton" style={{ width: 60, height: 8, marginBottom: 12 }} />
        <div className="skeleton" style={{ width: '90%', height: 18, marginBottom: 8 }} />
        <div className="skeleton" style={{ width: '75%', height: 18, marginBottom: 8 }} />
        <div className="skeleton" style={{ width: '55%', height: 18, marginBottom: 16 }} />
        <div className="skeleton" style={{ width: 120, height: 8 }} />
      </div>
      <div style={styles.sidebar}>
        {[0,1,2].map(i => (
          <div key={i} style={styles.sideItem}>
            <div className="skeleton" style={{ width: 24, height: 8, marginBottom: 6 }} />
            <div className="skeleton" style={{ width: '100%', height: 12, marginBottom: 4 }} />
            <div className="skeleton" style={{ width: '70%', height: 12, marginBottom: 6 }} />
            <div className="skeleton" style={{ width: 80, height: 8 }} />
          </div>
        ))}
      </div>
    </div>
  )
}

function SkeletonFeedItem() {
  return (
    <div style={styles.feedItem}>
      <div className="skeleton" style={{ width: 28, height: 8, minWidth: 28 }} />
      <div className="skeleton" style={{ flex: 1, height: 12 }} />
    </div>
  )
}

const styles = {
  wrap: { display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: 20, padding: '20px 0' },
  featured: { borderRight: '1px solid #e0d8cc', paddingRight: 20 },
  sidebar: { display: 'flex', flexDirection: 'column', gap: 0 },
  sideItem: { borderBottom: '1px solid #e0d8cc', paddingBottom: 12, marginBottom: 12 },
  feedItem: { display: 'flex', gap: 12, alignItems: 'center', padding: '10px 0', borderBottom: '1px solid #ece6de' },
}

export { SkeletonMagazine, SkeletonFeedItem }
