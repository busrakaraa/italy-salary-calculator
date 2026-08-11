interface WarningMessageProps { children: string; tone?: 'info' | 'warning' }

export function WarningMessage({ children, tone = 'info' }: WarningMessageProps) {
  return <div className={`notice notice-${tone}`} role={tone === 'warning' ? 'alert' : 'status'}><span aria-hidden="true">{tone === 'warning' ? '!' : 'i'}</span><p>{children}</p></div>
}
