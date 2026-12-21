import { STATUS_LABELS, isCancelled, stepOf } from './orders'
import { CANCELLED_COLOR, STEP_COLORS } from './orderView'

// How an order's state is shown: label, colour and the kanji stamp used on
// the dish ticket.
const STAMPS = ['調理中', '配達中', 'お届け済']

export const statusOf = (order) => {
  if (isCancelled(order)) return { label: 'Cancelled', color: CANCELLED_COLOR, stamp: '取消' }
  if (!order.payment) return { label: 'Unpaid', color: CANCELLED_COLOR, stamp: '未払' }
  const step = stepOf(order.status)
  return { label: STATUS_LABELS[order.status] ?? STATUS_LABELS['Food Processing'], color: STEP_COLORS[step], stamp: STAMPS[step] }
}
