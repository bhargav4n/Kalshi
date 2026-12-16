import { useState } from "react"
import axios from "axios";

export function Signup()
{
    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    const signupFn = async () => {
        setLoading(true);
        try
        {
            const newUser = {
                "username" : username,
                "email" : email,
                "password" : password
            }
            const res = await axios.post("http://localhost:3001/api/auth/signup", newUser ) ;
            setMessage(res.data.message);
        }
        catch(error : any)
        {
            (!error.response)?
                setMessage("Server error"):
                setMessage(error.response.data.message);
        }
        setLoading(false);
    }
    
    return (
    <div>
        <h1>SignUp</h1>
        <div style={{marginBottom: 15}}>
            <input type="text" placeholder="Username" value={username} onChange={(e)=>setUsername(e.target.value)}></input>
        </div>
        <div style={{marginBottom: 15}}>
            <input type="email" placeholder="Email" value={email} onChange={(e)=> setEmail(e.target.value)}></input>
        </div>
        <div style={{marginBottom: 15}}>
            <input type="password" placeholder="Password" value={password} onChange={(e)=> setPassword(e.target.value)}></input>
        </div>
        <div style={{marginBottom: 15}}>
            <button type="button" onClick={signupFn} > {loading ? "Signing up..." : "Sign up"} </button>
        </div>
        Status : {message}
    </div>)
}