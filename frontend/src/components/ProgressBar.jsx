const ProgressBar = ({ value, label }) => (
  <div
    role="progressbar"
    aria-label={label}
    aria-valuenow={value}
    aria-valuemin={0}
    aria-valuemax={100}
    className="h-2 rounded-full bg-accent-soft overflow-hidden"
  >
    <div className="h-full bg-accent transition-all duration-500" style={{ width: `${value}%` }} />
  </div>
)

export default ProgressBar
