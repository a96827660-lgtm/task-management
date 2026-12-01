import { Link } from 'react-router'

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 px-4 text-center">
      <h1 className="text-6xl font-bold text-indigo-600">404</h1>
      <p className="text-slate-600">Хуудас олдсонгүй</p>
      <Link to="/" className="btn btn-primary">
        Нүүр хуудас руу
      </Link>
    </div>
  )
}
