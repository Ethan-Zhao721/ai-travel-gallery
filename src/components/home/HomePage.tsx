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
            This is a personal archive — cities I've walked through, places I've lived in for years, strangers I caught on the street, views I sat with long enough to remember. This is where my stories begin.
          </p>
          <p style={{ fontSize: '15px', lineHeight: '1.8' }}>
            China, north to south. The US, coast to state to state, across a decade.
            Now London — and wherever Europe takes me next.
          </p>

          <div className="pt-4 space-y-1" style={{ fontSize: '14px', lineHeight: '2', color: '#555' }}>
            <p style={{ fontStyle: 'italic', color: '#111', marginBottom: '4px' }}>Currently</p>
            <p>Wandering — destination unknown</p>
          </div>
        </div>

      </div>
    </div>
  );
}
