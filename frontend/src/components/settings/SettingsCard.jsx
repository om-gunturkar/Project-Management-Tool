const SettingsCard = ({ title, description, children }) => (
  <section className="bg-card border border-line rounded-xl p-5 md:p-6 shadow-sm">
    <h2 className="text-lg font-semibold">{title}</h2>
    {description && <p className="text-sm text-muted mt-1">{description}</p>}
    <div className="mt-5">{children}</div>
  </section>
)

export default SettingsCard
