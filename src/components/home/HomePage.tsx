export function HomePage() {
  return (
    <div
      style={{ margin: '0 calc(50% - 50vw)', width: '100vw', background: '#fff', minHeight: '100vh' }}
      className="flex items-center justify-center px-16 py-24"
    >
      <div className="flex w-full items-start justify-between gap-24">

        {/* Photo */}
        <div className="w-[340px] shrink-0">
          <img
            src="/images/ethan.jpg"
            alt="Ethan"
            className="w-full h-auto block"
          />
        </div>

        {/* Text */}
        <div className="w-[320px] shrink-0 pt-4 space-y-6" style={{ fontFamily: 'Georgia, serif', color: '#111', textAlign: 'right' }}>
          <p style={{ fontSize: '15px', lineHeight: '1.8' }}>
            I travel slowly and photograph even slower.
          </p>
          <p style={{ fontSize: '15px', lineHeight: '1.8' }}>
            This is a personal archive — cities I've walked through, windows I've looked out of, and small moments that felt worth keeping.
          </p>
          <p style={{ fontSize: '15px', lineHeight: '1.8' }}>
            Born and raised in China. Spent my university years and most of my twenties in Arizona.
            Now calling London home — for now.
          </p>

          <div className="pt-4 space-y-1" style={{ fontSize: '14px', lineHeight: '2', color: '#555' }}>
            <p style={{ fontStyle: 'italic', color: '#111', marginBottom: '4px' }}>Currently</p>
            <p>Exploring Southeast Asia</p>
            <p>Building this site</p>
          </div>

          <div className="pt-2 space-y-1" style={{ fontSize: '14px', lineHeight: '2', color: '#555' }}>
            <p style={{ fontStyle: 'italic', color: '#111', marginBottom: '4px' }}>Contact</p>
            <p>ethanzhao8@gmail.com</p>
          </div>
        </div>

      </div>
    </div>
  );
}
