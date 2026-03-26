import { useState } from "react";

const API = "http://localhost:3000/api";

export default function LoginPage({ onLogin }) {

  const [email,setEmail] = useState("admin@mazadtn.com")
  const [password,setPassword] = useState("")
  const [error,setError] = useState("")
  const [loading,setLoading] = useState(false)

  async function handleLogin(e){

    e.preventDefault()
    setError("")
    setLoading(true)

    try{

      const res = await fetch(`${API}/auth/login`,{
        method:"POST",
        headers:{
          "Content-Type":"application/json"
        },
        body:JSON.stringify({
          email,
          password
        })
      })

      const data = await res.json()

      if(!res.ok){
        throw new Error(data.message || "Erreur login")
      }

      localStorage.setItem("token",data.access_token)

      onLogin(data.user)

    }catch(err){
      setError(err.message)
    }

    setLoading(false)
  }

  return(

    <div className="max-w-md mx-auto mt-20">

      <h2 className="text-xl font-bold mb-6">Connexion</h2>

      <form onSubmit={handleLogin} className="space-y-4">

        <input
          type="email"
          placeholder="Adresse email"
          value={email}
          onChange={e=>setEmail(e.target.value)}
          className="w-full border p-2 rounded"
        />

        <input
          type="password"
          placeholder="Mot de passe"
          value={password}
          onChange={e=>setPassword(e.target.value)}
          className="w-full border p-2 rounded"
        />

        {error && (
          <div className="text-red-600 text-sm">
            {error}
          </div>
        )}

        <button
          className="w-full bg-blue-600 text-white p-2 rounded"
          disabled={loading}
        >
          {loading ? "Connexion..." : "Se connecter"}
        </button>

      </form>

    </div>

  )
}
