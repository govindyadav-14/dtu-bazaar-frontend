import { useEffect, useState } from "react";
import SellForm from "./sellForm.jsx";
const API = import.meta.env.VITE_API_URL || "http://localhost:5000";
import SignupForm from "./SignupForm.jsx";
export default function App() {
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [items, setItems] = useState([]);
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  useEffect(() => {
    if (!token) return;
    async function loadItems() {
      const res = await fetch(`${API}/listings`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) return logout();
      setItems(await res.json());
    }
    loadItems();
  }, [token]);

  async function login(e) {
    e.preventDefault();
    const res = await fetch(`${API}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok) return setMessage(data.message);
    localStorage.setItem("token", data.token);
    setToken(data.token);
    setMessage("");
  }

  function logout() {
    localStorage.removeItem("token");
    setToken(null);
    setItems([]);
  }
  const myId = token
    ? JSON.parse(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))).id
    : null;

  async function removeItem(id) {
    if (!window.confirm("Remove this item?")) return;
    const res = await fetch(`${API}/listings/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.status === 401) return logout();
    if (!res.ok) return setMessage("Could not remove the item");
    setItems((old) => old.filter((item) => item._id !== id));
  }
  const shown = items.filter(
    (item) =>
      item.title.toLowerCase().includes(search.toLowerCase()) &&
      (category === "" || item.category === category)
  );
  return (
    <main>
      <h1>DTU Bazaar</h1>
      {token ? (
        <button onClick={logout}>Log out</button>
      ) : (
        <form onSubmit={login}>
          <input type="email" placeholder="DTU email" value={email}
            onChange={(e) => setEmail(e.target.value)} />
          <input type="password" placeholder="Password" value={password}
            onChange={(e) => setPassword(e.target.value)} />
          <button>Log in</button>
        </form>
      )}
      {!token && <SignupForm api={API} />}
      <p>{message}</p>
      {token && (
        <SellForm api={API} token={token}
          onAdded={(item) => setItems((old) => [item, ...old])} />
      )}
      {token && (
        <div>
          <input placeholder="Search items" value={search}
            onChange={(e) => setSearch(e.target.value)} />
          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">All categories</option>
            <option>Books</option>
            <option>Lab gear</option>
            <option>Electronics</option>
            <option>Cycles</option>
            <option>Hostel</option>
            <option>Other</option>
          </select>
        </div>
      )}
      <div className="grid">
        {shown.map((item) => (
          <div className="card" key={item._id}>
            {item.photoUrl && <img src={item.photoUrl} alt={item.title} width="200" />}
            <h2>{item.title}</h2>
            <p>₹{item.price}</p>
            {item.owner === myId && (
              <button onClick={() => removeItem(item._id)}>Mark as sold</button>
            )}
            <a href={`https://wa.me/91${item.phone}`} target="_blank" rel="noreferrer">
              Message seller
            </a>
          </div>
        ))}
      </div>

    </main>
  );
}