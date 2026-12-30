import { useEffect, useState } from "react";
import SellForm from "./sellForm.jsx";
const API = "http://localhost:5000";

export default function App() {
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [items, setItems] = useState([]);
  const [message, setMessage] = useState("");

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
      <p>{message}</p>
      {token && (
        <SellForm api={API} token={token}
          onAdded={(item) => setItems((old) => [item, ...old])} />
      )}

      {items.map((item) => (
        <div key={item._id}>
          {item.photoUrl && <img src={item.photoUrl} alt={item.title} width="200" />}
          <h2>{item.title}</h2>
          <p>₹{item.price}</p>
        </div>
      ))}
    </main>
  );
}