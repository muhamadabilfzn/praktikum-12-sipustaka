import { useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { apiRequest, apiUrl } from './api/client'
import { useAuth } from './auth'
import { ErrorBox, FileInput, Heading, LoadState, useLoad } from './ui'

function Cover({ book }) {
  const [failed, setFailed] = useState(false)
  return book.cover_url && !failed
    ? <img className="cover" src={apiUrl(`/books/${book.id}/cover`) + `?v=${encodeURIComponent(book.updated_at || '')}`} alt={`Sampul ${book.judul}`} onError={() => setFailed(true)} />
    : <div className="cover cover-placeholder">Tanpa sampul</div>
}

export function Books() {
  const { user } = useAuth()
  const { state: navigation } = useLocation()
  const state = useLoad((signal) => apiRequest('/books', { signal }), [])
  return <>
    <Heading title="Katalog buku">{user && <Link className="button" to="/buku/tambah">Tambah buku</Link>}</Heading>
    {navigation?.notice && <p className="notice" role="status">{navigation.notice}</p>}
    <LoadState state={state}>{(books) => books.length ? <div className="grid-cards">
      {books.map((book) => <article className="card" key={book.id}>
        <Cover book={book} />
        <h2 className="mt-4"><Link to={`/buku/${book.id}`}>{book.judul}</Link></h2>
        <p className="muted mt-1">{book.penulis} · {book.tahun_terbit}</p>
        <p className="mt-2">Stok {book.stok}</p>
      </article>)}
    </div> : <p className="panel">Belum ada buku dalam katalog.</p>}</LoadState>
  </>
}

export function BookDetail() {
  const { id } = useParams()
  const { user, token } = useAuth()
  const navigate = useNavigate()
  const { state: navigation } = useLocation()
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)
  const state = useLoad((signal) => apiRequest(`/books/${id}`, { signal }), [id])

  async function mutate(method, body) {
    setBusy(true)
    setError(null)
    try {
      if (method === 'DELETE') {
        await apiRequest(`/books/${id}`, { method, token })
        navigate('/', { replace: true, state: { notice: 'Buku berhasil dihapus.' } })
      } else {
        const loan = await apiRequest('/loans', { method, token, body: { ...body, book_id: Number(id) } })
        navigate(`/peminjaman/${loan.id}`, { state: { notice: 'Peminjaman berhasil dicatat.' } })
      }
    } catch (failure) {
      setError(failure)
    } finally {
      setBusy(false)
    }
  }

  return <LoadState state={state}>{(book) => <>
    <Heading title={book.judul}>
      <Link className="button secondary" to="/">Katalog</Link>
      {user && <><Link className="button secondary" to={`/buku/${book.id}/ubah`}>Ubah buku</Link>
        <button className="danger" disabled={busy} onClick={() => {
          if (confirm('Hapus buku ini?')) mutate('DELETE')
        }}>Hapus buku</button></>}
    </Heading>
    {navigation?.notice && <p className="notice" role="status">{navigation.notice}</p>}
    <ErrorBox error={error} />
    <div className="grid gap-4 md:grid-cols-[260px_1fr]">
      <Cover key={book.id} book={book} />
      <div className="panel">
        <dl className="details">
          <dt>Penulis</dt><dd>{book.penulis}</dd>
          <dt>Penerbit</dt><dd>{book.penerbit}</dd>
          <dt>Tahun terbit</dt><dd>{book.tahun_terbit}</dd>
          <dt>Stok</dt><dd>{book.stok}</dd>
        </dl>
        {user && <form className="mt-5 max-w-sm" onSubmit={(event) => {
          event.preventDefault()
          mutate('POST', Object.fromEntries(new FormData(event.currentTarget)))
        }}>
          <label>Tanggal pinjam<input type="date" name="tanggal_pinjam" required /></label>
          <button disabled={busy}>Pinjam buku</button>
        </form>}
      </div>
    </div>
  </>}</LoadState>
}

export function BookForm() {
  const { id } = useParams()
  const state = useLoad((signal) => id ? apiRequest(`/books/${id}`, { signal }) : {}, [id])
  return <LoadState state={state}>{(book) => <BookFields key={id || 'new'} book={book} id={id} />}</LoadState>
}

function BookFields({ book, id }) {
  const { token } = useAuth()
  const navigate = useNavigate()
  const [file, setFile] = useState(null)
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  async function submit(event) {
    event.preventDefault()
    const body = new FormData(event.currentTarget)
    if (!file) body.delete('cover')
    if (id) body.set('_method', 'PATCH')
    setError(null)
    setBusy(true)
    try {
      const saved = await apiRequest(id ? `/books/${id}` : '/books', { method: 'POST', body, token })
      navigate(`/buku/${saved.id}`, { state: { notice: id ? 'Perubahan buku disimpan.' : 'Buku berhasil ditambahkan.' } })
    } catch (failure) {
      setError(failure)
    } finally {
      setBusy(false)
    }
  }

  return <section className="panel form-panel">
    <Heading title={id ? 'Ubah buku' : 'Tambah buku'} />
    <ErrorBox error={error} />
    <form onSubmit={submit}>
      <label>Judul<input name="judul" defaultValue={book.judul} required maxLength={200} /></label>
      <label>Penulis<input name="penulis" defaultValue={book.penulis} required maxLength={255} /></label>
      <label>Penerbit<input name="penerbit" defaultValue={book.penerbit} required maxLength={255} /></label>
      <div className="grid grid-cols-2 gap-3">
        <label>Tahun terbit<input type="number" name="tahun_terbit" defaultValue={book.tahun_terbit} required /></label>
        <label>Stok<input type="number" name="stok" defaultValue={book.stok ?? 0} required /></label>
      </div>
      {book.cover_url && !file && <img className="preview" src={apiUrl(`/books/${id}/cover`)} alt="Sampul tersimpan" />}
      <FileInput name="cover" label="Sampul (JPG, JPEG, PNG, maks. 2 MB)" accept=".jpg,.jpeg,.png" file={file} onFile={setFile} preview />
      <div className="actions"><button disabled={busy}>Simpan buku</button><Link to={id ? `/buku/${id}` : '/'}>Batal</Link></div>
    </form>
  </section>
}

export function Loans() {
  const { token } = useAuth()
  const { state: navigation } = useLocation()
  const state = useLoad(async (signal) => {
    const [loans, books] = await Promise.all([apiRequest('/loans', { token, signal }), apiRequest('/books', { signal })])
    return { loans, titles: new Map(books.map((book) => [book.id, book.judul])) }
  }, [token])
  return <>
    <Heading title="Peminjaman saya" />
    {navigation?.notice && <p className="notice" role="status">{navigation.notice}</p>}
    <LoadState state={state}>{({ loans, titles }) => loans.length ? <div className="stack">
      {loans.map((loan) => <article className="panel" key={loan.id}>
        <h2><Link to={`/peminjaman/${loan.id}`}>{titles.get(loan.book_id) || `Buku #${loan.book_id}`}</Link></h2>
        <p className="muted mt-1">{loan.tanggal_pinjam} · {loan.status}</p>
      </article>)}
    </div> : <p className="panel">Anda belum memiliki peminjaman.</p>}</LoadState>
  </>
}

export function LoanDetail() {
  const { id } = useParams()
  const { token } = useAuth()
  const { state: navigation } = useLocation()
  const navigate = useNavigate()
  const [error, setError] = useState(null)
  const [notice, setNotice] = useState(navigation?.notice)
  const [busy, setBusy] = useState(false)
  const state = useLoad(async (signal) => {
    const loan = await apiRequest(`/loans/${id}`, { token, signal })
    const book = await apiRequest(`/books/${loan.book_id}`, { signal })
    return { loan, book }
  }, [id, token])

  async function mutate(method, body) {
    setBusy(true)
    setError(null)
    setNotice(null)
    try {
      await apiRequest(`/loans/${id}`, { method, token, body })
      if (method === 'DELETE') navigate('/peminjaman', { replace: true, state: { notice: 'Peminjaman berhasil dihapus.' } })
      else {
        setNotice('Buku ditandai sebagai Dikembalikan.')
        state.reload()
      }
    } catch (failure) {
      setError(failure)
    } finally {
      setBusy(false)
    }
  }

  return <>
    <Heading title="Detail peminjaman"><Link className="button secondary" to="/peminjaman">Peminjaman saya</Link></Heading>
    {notice && <p className="notice" role="status">{notice}</p>}
    <ErrorBox error={error} />
    <LoadState state={state}>{({ loan, book }) => <section className="panel form-panel">
      <h2><Link to={`/buku/${book.id}`}>{book.judul}</Link></h2>
      <dl className="details my-4">
        <dt>Tanggal pinjam</dt><dd>{loan.tanggal_pinjam}</dd>
        <dt>Tanggal kembali</dt><dd>{loan.tanggal_kembali || '—'}</dd>
        <dt>Status</dt><dd>{loan.status}</dd>
      </dl>
      {loan.status !== 'Dikembalikan' && <form className="mb-4" onSubmit={(event) => {
        event.preventDefault()
        mutate('PATCH', { ...Object.fromEntries(new FormData(event.currentTarget)), status: 'Dikembalikan' })
      }}>
        <label>Tanggal kembali<input type="date" name="tanggal_kembali" min={loan.tanggal_pinjam} required /></label>
        <button disabled={busy}>Tandai dikembalikan</button>
      </form>}
      <button className="danger" disabled={busy} onClick={() => {
        if (confirm('Hapus peminjaman ini?')) mutate('DELETE')
      }}>Hapus peminjaman</button>
    </section>}</LoadState>
  </>
}
