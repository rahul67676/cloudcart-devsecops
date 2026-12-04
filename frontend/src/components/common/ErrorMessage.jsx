import Button from './Button'

function ErrorMessage({
  title = 'Something went wrong',
  message = 'Please try again later.',
  onRetry,
}) {
  return (
    <div className="error-message">
      <div role="alert">
        <h3>{title}</h3>
        <p>{message}</p>
      </div>

      {typeof onRetry === 'function' && (
        <Button
          variant="danger"
          onClick={onRetry}
        >
          Try Again
        </Button>
      )}
    </div>
  )
}

export default ErrorMessage