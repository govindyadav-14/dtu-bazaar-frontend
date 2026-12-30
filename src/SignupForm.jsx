import { useState } from "react";

export default function SignupForm({ api }) {
    const [data, setData] = useState({ name: "", email: "", password: "", otp: "" });
    const [step, setStep] = useState("signup");
    const [message, setMessage] = useState("");

    const change = (e) => setData({ ...data, [e.target.name]: e.target.value });

    async function submit(e) {
        e.preventDefault();
        setMessage("Please wait...");
        try {
            const res = await fetch(`${api}/${step}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data),
            });
            const reply = await res.json();
            setMessage(reply.message);
            if (res.ok) setStep(step === "signup" ? "verify" : "done");
        } catch {
            setMessage("Could not reach the server");
        }
    }

    if (step === "done") return <p>Verified. You can log in now.</p>;

    return (
        <form onSubmit={submit}>
            <h2>Create account</h2>
            {step === "signup" ? (
                <>
                    <input name="name" placeholder="Name" onChange={change} required />
                    <input name="email" type="email" placeholder="DTU email" onChange={change} required />
                    <input name="password" type="password" placeholder="Password (8+)"
                        minLength="8" onChange={change} required />
                </>
            ) : (
                <input key="otp" name="otp" placeholder="6-digit code" onChange={change} required />
            )}
            <button>{step === "signup" ? "Send code" : "Verify"}</button>
            <p>{message}</p>
        </form>
    );
}