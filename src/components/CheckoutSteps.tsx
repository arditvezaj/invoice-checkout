export type CheckoutStep = 'shop' | 'review' | 'complete'

const STEPS: { id: CheckoutStep; label: string }[] = [
  { id: 'shop', label: 'Shop' },
  { id: 'review', label: 'Review' },
  { id: 'complete', label: 'Invoices' },
]

export const CheckoutSteps = ({ current }: { current: CheckoutStep }) => {
  const currentIndex = STEPS.findIndex((step) => step.id === current)

  return (
    <ol className="mb-6 flex flex-wrap items-center gap-2 text-sm print:hidden">
      {STEPS.map((step, index) => (
        <li
          key={step.id}
          aria-current={index === currentIndex ? 'step' : undefined}
          className="flex items-center gap-2"
        >
          <span
            className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold ${
              index <= currentIndex ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-600'
            }`}
          >
            {index + 1}
          </span>
          <span className={index === currentIndex ? 'font-semibold' : 'text-gray-500'}>
            {step.label}
          </span>
          {index < STEPS.length - 1 && <span className="mx-1 h-px w-8 bg-gray-300" />}
        </li>
      ))}
    </ol>
  )
}
