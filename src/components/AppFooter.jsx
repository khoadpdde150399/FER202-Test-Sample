import about from '../data/about'

export default function AppFooter() {
  return (
    <footer className="border-top mt-4 py-3 text-center text-muted">
      <div className="mb-2">
        <img
          src={about.logo}
          alt={about.appName}
          width="50"
          height="50"
          onError={(e) => {
            e.target.style.display = 'none'
          }}
        />
      </div>

      <div>{about.copyright}</div>

      <div>
        <strong>Version:</strong> {about.version}
      </div>

      <div>
        <strong>Course:</strong> {about.course}
      </div>
    </footer>
  )
}