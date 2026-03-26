export default function HomeSection({ icon, title, subtitle, action, children }) {
  return (
    <section className="mt-10">
      <div className="flex items-start justify-between gap-4 mb-4">
        <div>
          <div className="flex items-center gap-2">
            {icon ? <span>{icon}</span> : null}
            <h2 className="text-[20px] font-bold text-slate-900">{title}</h2>
          </div>
          {subtitle ? (
            <p className="text-sm text-slate-500 mt-1">{subtitle}</p>
          ) : null}
        </div>

        {action ? (
          <button className="text-sm text-amber-600 hover:text-amber-700 font-medium">
            {action}
          </button>
        ) : null}
      </div>

      {children}
    </section>
  );
}
