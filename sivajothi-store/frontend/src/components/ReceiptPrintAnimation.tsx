import { useState } from 'react'
import { AnimatePresence, MotionConfig, motion } from 'motion/react'
import { Printer, RotateCcw, Scissors } from 'lucide-react'
import '../receipt.css'

type Item = { qty: number; name: string; price: number }
type Props = {
  shopName?: string; orderId?: string; date?: string; items?: Item[]
  subtotal?: number; tax?: number; taxLabel?: string; total?: number; barcodeId?: string; currency?: string
}
type Status = 'idle' | 'printing' | 'printed' | 'tearing' | 'torn'

const zigzag = (color: string) => ({
  height: 8, backgroundSize: '12px 8px',
  backgroundImage: `conic-gradient(from -37deg at 50% 100%, ${color} 74deg, transparent 0)`,
  transform: 'scaleY(-1)',
})
const btn = 'm-0 inline-flex items-center justify-center gap-2 rounded-full border border-solid border-black px-5 py-3 text-sm font-semibold cursor-pointer transition-colors disabled:cursor-wait disabled:opacity-60 hover:brightness-100'
const dark = `${btn} bg-black text-white`

export default function ReceiptPrintAnimation({
  shopName = 'WEBLIX STUDIO', orderId = '0482', date = '22 DEC 2026 | 10:42 AM',
  items = [{ qty: 1, name: 'Iced Spanish Latte', price: 5.5 }, { qty: 1, name: 'Matcha Oat Cortado', price: 6 }, { qty: 2, name: 'Almond Croissant', price: 7 }],
  subtotal = 17.62, tax = 0.88, taxLabel = 'Tax (5%)', total = 18.5, barcodeId = 'WBLX-8849204192', currency = '$',
}: Props) {
  const [status, setStatus] = useState<Status>('idle')
  const [run, setRun] = useState(0)
  const print = () => { setRun(n => n + 1); setStatus('printing') }
  const money = (n: number) => currency + n.toFixed(2)
  const row = (label: string, value: number, strong = false) => (
    <div className={`flex justify-between gap-3 ${strong ? 'text-base font-bold' : ''}`}><span>{label}</span><span>{money(value)}</span></div>)
  const rule = <div className="my-3 border-0 border-t border-dashed border-neutral-400" />
  const paperOut = status === 'printing' || status === 'printed' || status === 'tearing'
  const torn = status === 'torn'

  return (
    <MotionConfig reducedMotion="user">
      <div className="mx-auto box-border w-full max-w-[468px] overflow-hidden rounded-3xl bg-white px-4 py-8 text-center text-neutral-900 shadow-xl">
        <div className="relative z-10 mx-auto max-w-[420px]">
          <div className="flex h-10 items-center rounded-2xl bg-gradient-to-b from-neutral-100 via-neutral-300 to-neutral-400 px-5 shadow-md">
            <div className="h-3 w-full rounded-full bg-neutral-900 shadow-[inset_0_3px_5px_#000]" />
          </div>
          <div className="mx-5" style={zigzag('#a3a3a3')} />
        </div>

        <AnimatePresence key={run}>
          {paperOut && (
            <motion.div key="feed" className="-mt-1 flex flex-col justify-end"
              style={{ overflow: status === 'tearing' ? 'visible' : 'hidden' }}
              initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }}
              transition={{ duration: status === 'printing' ? 1.8 : 0.35, ease: 'easeInOut' }}
              onAnimationComplete={() => setStatus(s => (s === 'printing' ? 'printed' : s))}>
              <motion.div className="mx-auto w-[calc(100%-32px)] max-w-[388px] shrink-0 pb-4 drop-shadow-lg"
                animate={status === 'tearing' ? { y: [0, 14, 420], rotate: -3, opacity: [1, 1, 0] }
                  : status === 'printing' ? { rotate: [0, 0.6, -0.5, 0.35, -0.2, 0], x: [0, 1, -1, 1, 0, 0] } : { rotate: 0, x: 0 }}
                transition={status === 'tearing' ? { duration: 0.9, ease: [0.5, 0, 0.9, 0.4] } : { duration: 1.8, ease: 'easeInOut' }}
                onAnimationComplete={() => setStatus(s => (s === 'tearing' ? 'torn' : s))}>
                <div className="bg-[#FFFEF9] bg-[radial-gradient(#0000000a_1px,transparent_1px)] bg-[length:4px_4px] px-5 py-6 text-left font-mono text-xs leading-6">
                  <div className="text-center">
                    <div className="text-lg font-bold tracking-widest">{shopName}</div>
                    <div>ORDER #{orderId} · PAID</div>
                    <div className="text-3xl font-bold leading-10">{money(total)}</div>
                    <div>{date}</div>
                  </div>
                  {rule}
                  {items.map((i, n) => <div key={n}>{row(`${i.qty}X ${i.name}`, i.price)}</div>)}
                  {rule}
                  {row('Subtotal', subtotal)}{row(taxLabel, tax)}{row('TOTAL', total, true)}
                  {rule}
                  <div className="text-center">
                    <div className="font-bold">HAVE A NICE DAY!</div>
                    <div className="mt-2 flex h-12 justify-center gap-[2px]" aria-hidden="true">
                      {[...barcodeId.repeat(3)].map((c, n) => <span key={n} className="bg-neutral-900" style={{ width: 1 + ((c.charCodeAt(0) + n) % 3) }} />)}
                    </div>
                    <div className="tracking-widest">{barcodeId}</div>
                  </div>
                </div>
                <div style={zigzag('#FFFEF9')} />
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.div layout="position" className="pt-6">
          <p className="m-0 text-2xl font-bold" role="status">{torn ? 'Receipt Torn' : 'Payment Successful'}</p>
          <p className="mb-5 mt-1 text-sm text-neutral-500">{torn ? 'Ready to print a fresh copy anytime.' : 'You’re all set—now let the receipt roll!'}</p>
          {status === 'printed' || status === 'tearing' ? (
            <div className="flex flex-wrap justify-center gap-3">
              <button type="button" className={dark} onClick={print} disabled={status === 'tearing'}><RotateCcw size={16} />Re-print receipt</button>
              <button type="button" className={`${btn} bg-white text-black hover:border-orange-500 hover:bg-orange-500 hover:text-white`} onClick={() => setStatus('tearing')} disabled={status === 'tearing'}><Scissors size={16} />Tear receipt</button>
            </div>
          ) : (
            <button type="button" className={dark} onClick={print} disabled={status === 'printing'}><Printer size={16} />{status === 'printing' ? 'Printing...' : 'Print receipt'}</button>
          )}
        </motion.div>
      </div>
    </MotionConfig>
  )
}
