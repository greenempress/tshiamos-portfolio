type LoadingStateProps = {
  label: string
}

export function LoadingState({ label }: LoadingStateProps) {
  return (
    <p className="text-base text-[#69627B]" role="status">
      {label}
    </p>
  )
}

type ErrorStateProps = {
  label: string
}

export function ErrorState({ label }: ErrorStateProps) {
  return (
    <p className="text-base text-[#6E2F3C]" role="alert">
      {label}
    </p>
  )
}
