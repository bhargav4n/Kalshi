import axios from "axios"
import z from "zod"
import { useState } from "react"
import { useNavigate } from "react-router";

const signinSchema = z.object(
    {
        username : z.string().min(2).max(20),
        password : z.string().min(8).max(15)
    }
);

export function Signin()
{
    const navigate = useNavigate();
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    const signinFn = async ()=> {
        setMessage("");
        setLoading(true);
        try
        {
            const User = {
                "username" : username,
                "password" : password
            }
            const response = signinSchema.safeParse(User);
            if(response.success)
            {
                await axios.post("http://localhost:3001/api/auth/signin", User,  { withCredentials: true });
                navigate("/profile");
            }
            else
                setMessage("Fields can't be empty");
        }
        catch(error : any)
        {
            (!error.response)?
                setMessage("Server error"):
                setMessage(error.response.data.message);
        }
        setLoading(false);
    }

    return <div>
        <h1>SignIn</h1>
        <div style={{marginBottom: 15}}>
            <input type="text" placeholder="Username" value={username} onChange={(e)=>setUsername(e.target.value)}></input>
        </div>
        <div style={{marginBottom: 15}}>
            <input type="password" placeholder="password" value={password} onChange={(e)=>setPassword(e.target.value)}></input>
        </div>
        <div style={{marginBottom: 15}}>
            <button onClick={signinFn}>{loading ? "Signing in..." : "Sign in"}</button>
        </div>
        Status : { message }
    </div>
}