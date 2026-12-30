import { useState } from "react";

export default function SellForm({ api, token, onAdded }) {
    const [message, setMessage] = useState("");
    const [busy, setBusy] = useState(false);

    async function submit(e) {
        e.preventDefault();
        const form = e.target;
        setBusy(true);
        try {
            const res = await fetch(`${api}/listings`, {
                method: "POST",
                headers: { Authorization: `Bearer ${token}` },
                body: new FormData(form),
            });
            const data = await res.json();
            if (!res.ok) return setMessage(data.message);
            onAdded(data);
            form.reset();
            setMessage("Item posted");
        } catch {
            setMessage("Could not post. Try a photo under 2 MB.");
        } finally {
            setBusy(false);
        }
    }

    return (
        <form onSubmit={submit}>
            <input name="title" placeholder="Item name" required />
            <input name="price" type="number" min="0" placeholder="Price" required />
            <select name="category">
                <option>Books</option>
                <option>Lab gear</option>
                <option>Electronics</option>
                <option>Cycles</option>
                <option>Hostel</option>
                <option>Other</option>
            </select>
            <input name="phone" pattern="[6-9][0-9]{9}" placeholder="Phone (10 digits)" required />
            <textarea name="description" placeholder="Condition" maxLength="300" />
            <input name="photo" type="file" accept="image/*" />
            <button disabled={busy}>{busy ? "Posting..." : "Post item"}</button>
            <p>{message}</p>
        </form>
    );
}