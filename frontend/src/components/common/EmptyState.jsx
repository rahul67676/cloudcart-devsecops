import Button from './Button'

function EmptyState({
  title = 'Nothing to display',
  message = 'No data is available.',
  actionLabel,
  onAction,
}) {
  return (
    <div className="empty-state">
      <h3>{title}</h3>
      <p>{message}</p>

      {actionLabel && typeof onAction === 'function' && (
        <Button onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  )
}

export default EmptyState