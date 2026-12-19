import {
  Children,
  cloneElement,
  isValidElement,
  useState,
  type ReactNode,
  type InputHTMLAttributes,
} from 'react'
import { Link } from 'react-router-dom'
import { Eye, EyeOff, ArrowLeft, UsersRound } from 'lucide-react'
import icons from './icons.json'
import logo from './assets/logo.png'
import karim from './assets/karim.jpg'

export function Icon({ name, size, css = '' }: { name: string; size?: number; css?: string }) {
  if (name === 'users')
    return <UsersRound className={'icon ' + css} aria-hidden="true" size={size || 20} />
  const item = icons[name as keyof typeof icons]
  if (!item) return null
  const width = item.size
  return (
    <svg
      className={'icon ' + css}
      width={size || width}
      height={size || width}
      viewBox={'0 0 ' + width + ' ' + width}
      aria-hidden="true"
      fill="currentColor"
    >
      <path transform={'translate(' + item.offset.join(' ') + ')'} d={item.path} />
    </svg>
  )
}
export const Logo = () => (
  <Link to="/" className="logo" aria-label="YAQZ home">
    <img src={logo} alt="YAQZ" />
  </Link>
)
export const Tag = ({
  children = 'Demo Data',
  tone = 'orange',
}: {
  children?: ReactNode
  tone?: string
}) => <span className={'tag ' + tone}>{children}</span>
export const Back = ({ to, children }: { to: string; children: ReactNode }) => (
  <Link to={to} className="back">
    <ArrowLeft size={17} />
    {children}
  </Link>
)
export const Status = ({ children, error = false }: { children: ReactNode; error?: boolean }) =>
  children ? (
    <div className={'notice ' + (error ? 'red' : 'green')} role={error ? 'alert' : 'status'}>
      {children}
    </div>
  ) : null
export const Avatar = ({ name, photo = false }: { name: string; photo?: boolean }) =>
  photo ? (
    <img className="avatar" src={karim} alt={name} />
  ) : (
    <span className="avatar">
      {name
        .split(' ')
        .slice(0, 2)
        .map((p) => p[0])
        .join('')
        .toUpperCase()}
    </span>
  )
export function Field({
  label,
  type = 'text',
  hint,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { label: string; hint?: ReactNode }) {
  const [show, setShow] = useState(false)
  const secret = type === 'password'
  return (
    <div className="field">
      <label htmlFor={props.name}>{label}</label>
      <div className="inputWrap">
        <input
          {...props}
          id={props.name}
          className={secret ? 'secret' : ''}
          type={secret && show ? 'text' : type}
        />
        {secret && (
          <button
            type="button"
            className="eye"
            onClick={() => setShow(!show)}
            aria-label={(show ? 'Hide ' : 'Show ') + label}
            aria-pressed={show}
          >
            {show ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
      </div>
      {hint && <small>{hint}</small>}
    </div>
  )
}
export function Facts({ items, cols = 2 }: { items: [string, ReactNode][]; cols?: number }) {
  return (
    <dl className={'facts grid c' + cols}>
      {items.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  )
}
export function Table({
  columns,
  children,
  css = '',
}: {
  columns: string[]
  children: ReactNode
  css?: string
}) {
  const rows = Children.map(children, (row) => {
    if (!isValidElement<{ children: ReactNode }>(row)) return row
    const cells = Children.toArray(row.props.children).filter(isValidElement)
    return cloneElement(
      row,
      {},
      cells.map((cell, i) =>
        cloneElement(cell as React.ReactElement<{ 'data-label': string }>, {
          'data-label': columns[i],
        }),
      ),
    )
  })
  return (
    <div className="tableWrap">
      <table className={css}>
        <thead>
          <tr>
            {columns.map((col) => (
              <th key={col} scope="col">
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{rows}</tbody>
      </table>
    </div>
  )
}
export function SwitchPage({
  page,
  count,
  set,
}: {
  page: number
  count: number
  set: (p: number) => void
}) {
  if (count < 2) return null
  return (
    <nav className="pages" aria-label="Pages">
      <button disabled={page === 1} onClick={() => set(page - 1)}>
        Previous
      </button>
      {Array.from({ length: count }, (_, i) => i + 1)
        .filter((i) => i >= Math.min(page, count - 1) && i <= page + 1)
        .map((i) => (
          <button key={i} aria-current={page === i ? 'page' : undefined} onClick={() => set(i)}>
            {i}
          </button>
        ))}
      <button disabled={page === count} onClick={() => set(page + 1)}>
        Next
      </button>
    </nav>
  )
}
