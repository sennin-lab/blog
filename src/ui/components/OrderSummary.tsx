import type { CSSProperties, ReactNode } from 'react';

export interface OrderLine {
  id: string;
  name: ReactNode;
  /** Unit price in the smallest display unit (yen). */
  price: number;
  quantity?: number;
  image?: ReactNode;
  /** Small note under the name, e.g. "サイズ: M". */
  note?: ReactNode;
}

export interface OrderSummaryProps {
  lines: OrderLine[];
  /** Discount amount, subtracted from the subtotal. */
  discount?: { label: ReactNode; amount: number };
  /** Shipping fee. Default: 0. */
  shipping?: number;
  /** Tax amount. Default: 0. Calculate it in your app, since rules differ by region. */
  tax?: number;
  /** Formats an amount for display. Default: ¥ with thousands separators. */
  formatPrice?: (amount: number) => string;
  title?: ReactNode;
  /** Shown under the total, e.g. a note about the tax rate or a checkout button. */
  footer?: ReactNode;
  /** Replace the default row for each line. */
  renderLine?: (line: OrderLine) => ReactNode;
  className?: string;
}

export const formatYen = (amount: number) => `¥${amount.toLocaleString('ja-JP')}`;

/** Order summary for a checkout screen: line items, subtotal, discount, shipping, tax, and total. */
export function OrderSummary({
  lines,
  discount,
  shipping = 0,
  tax = 0,
  formatPrice = formatYen,
  title = '注文内容',
  footer,
  renderLine,
  className = '',
}: OrderSummaryProps) {
  const subtotal = lines.reduce((sum, l) => sum + l.price * (l.quantity ?? 1), 0);
  const discountAmount = discount?.amount ?? 0;
  const total = subtotal - discountAmount + shipping + tax;
  const count = lines.reduce((sum, l) => sum + (l.quantity ?? 1), 0);

  return (
    <section className={`ui-order ${className}`.trim()} aria-label={typeof title === 'string' ? title : '注文内容'}>
      <div className="ui-order-head">
        <span className="ui-order-title">{title}</span>
        <span className="ui-order-count">{count} 点</span>
      </div>

      <ul className="ui-order-lines">
        {lines.map((line, i) => (
          <li key={line.id} className="ui-order-line" style={{ '--i': i } as CSSProperties}>
            {renderLine ? (
              renderLine(line)
            ) : (
              <>
                {line.image && <span className="ui-order-img">{line.image}</span>}
                <span className="ui-order-name">
                  <span>{line.name}</span>
                  {line.note && <span className="ui-order-note">{line.note}</span>}
                </span>
                <span className="ui-order-qty">× {line.quantity ?? 1}</span>
                <span className="ui-order-price">{formatPrice(line.price * (line.quantity ?? 1))}</span>
              </>
            )}
          </li>
        ))}
      </ul>

      <dl className="ui-order-totals">
        <div>
          <dt>小計</dt>
          <dd>{formatPrice(subtotal)}</dd>
        </div>
        {discount && (
          <div className="is-discount">
            <dt>{discount.label}</dt>
            <dd>-{formatPrice(discountAmount)}</dd>
          </div>
        )}
        <div>
          <dt>送料</dt>
          <dd>{shipping === 0 ? '無料' : formatPrice(shipping)}</dd>
        </div>
        <div>
          <dt>税</dt>
          <dd>{formatPrice(tax)}</dd>
        </div>
        <div className="is-total">
          <dt>合計</dt>
          <dd>{formatPrice(total)}</dd>
        </div>
      </dl>

      {footer && <div className="ui-order-footer">{footer}</div>}
    </section>
  );
}
