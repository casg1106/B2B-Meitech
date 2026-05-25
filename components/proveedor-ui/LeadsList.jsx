// components/proveedor-ui/LeadsList.jsx
import LeadCard from "./LeadCard";

export default function LeadsList({ leads = [], leadsRef }) {
  if (!leads.length) {
    return (
      <section ref={leadsRef} id="leads" className="mt-22 scroll-mt-24">
        <div className="text-center py-12">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 mb-4">
            <svg
              className="w-8 h-8 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
              />
            </svg>
          </div>
          <p className="text-gray-600 mb-2">
            Aún no hay compradores que coincidan con tus servicios.
          </p>
          <p className="text-sm text-[var(--muted)]">
            Los compradores aparecerán aquí cuando busquen lo que ofreces.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section ref={leadsRef} id="leads" className="mt-12 scroll-mt-24">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-extrabold">
          Compradores interesados en ti
        </h2>
        <div className="h-[3px] w-24 bg-[var(--accent)] mx-auto mt-2" />
        <p className="text-[var(--muted)] mt-3">
          Estos compradores buscan activamente los servicios que ofreces
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {leads.map((lead, idx) => (
          <LeadCard key={lead.id} lead={lead} rank={idx + 1} />
        ))}
      </div>
    </section>
  );
}

